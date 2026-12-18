import amqp, { type ConfirmChannel, type ConsumeMessage } from "amqplib";
import { describe, expect, it, onTestFinished } from "vitest";
import { join } from "node:path";
import { readFile } from "node:fs/promises";

describe("send EGVP v1 example message", () => {
  it("connects securely to the message broker and opens a channel", async () => {
    expect.hasAssertions();
    const messageBrokerSettings = await loadMessageBrokerConnectionSettings();
    const messageBrokerConnection = await openMessageBrokerConnection(
      messageBrokerSettings,
    );
    const messageBrokerChannel = await messageBrokerConnection.createChannel();
    messageBrokerChannel.on("error", () => {});
    await expect(messageBrokerChannel.close()).resolves.toBeUndefined();
  });

  it(
    "sends an example message and receives a delivery reply",
    async () => {
      expect.hasAssertions();
      const messageBrokerSettings = await loadMessageBrokerConnectionSettings();
      const correlationId = globalThis.crypto.randomUUID();
      const request = buildExampleMessageRequest(
        messageBrokerSettings,
        correlationId,
      );

      const messageBrokerConnection = await openMessageBrokerConnection(
        messageBrokerSettings,
      );
      const confirmChannel =
        await messageBrokerConnection.createConfirmChannel();
      const pendingReply = await listenForReply(confirmChannel, request);

      await publishRequest(confirmChannel, request);

      const reply = await pendingReply.promise;
      const parsedBody: unknown = JSON.parse(reply.content.toString("utf8"));

      expect(reply.properties).toMatchObject({
        correlationId,
        type: egvpV1MessagingSpec.replyMessageType,
      });
      expect(parsedBody).toMatchObject({
        // oxlint-disable-next-line typescript/no-unsafe-type-assertion
        messageId: expect.any(String) as string,
      });
    },
    messageBrokerTestSettings.replyTimeoutMs +
      messageBrokerTestSettings.testTimeoutBufferMs,
  );
});

async function loadMessageBrokerConnectionSettings(): Promise<MessageBrokerConnectionSettings> {
  const messageBrokerCredentials = await readMountedMessageBrokerCredentials();
  const messageBrokerUrl = new URL(messageBrokerCredentials.uri);

  if (
    messageBrokerUrl.protocol !== messageBrokerTestSettings.requiredProtocol
  ) {
    throw new Error(
      `Message broker URI must use "${messageBrokerTestSettings.requiredProtocol}", got "${messageBrokerUrl.protocol}".`,
    );
  }

  return {
    messageBrokerUrl: messageBrokerUrl.toString(),
    username: messageBrokerCredentials.username,
    password: messageBrokerCredentials.password,
    replyQueue: `${egvpV1MessagingSpec.replyQueuePrefix}${messageBrokerCredentials.username}`,
  };
}

async function readMountedMessageBrokerCredentials(): Promise<MessageBrokerCredentials> {
  const [uri, username, password] = await Promise.all([
    readSecretFile(mountedCredentialFiles.uri),
    readSecretFile(mountedCredentialFiles.username),
    readSecretFile(mountedCredentialFiles.password),
  ]);

  return { uri, username, password };
}

async function readSecretFile(filePath: string): Promise<string> {
  const fileContent = await readFile(filePath, "utf8").catch(
    (error: unknown) => {
      throw new Error(`Failed to read credential file "${filePath}".`, {
        cause: error,
      });
    },
  );

  const trimmedValue = fileContent.trim();
  if (trimmedValue === "") {
    throw new Error(`Credential file "${filePath}" is empty.`);
  }

  return trimmedValue;
}

const messageBrokerTestSettings = {
  credentialsDir: "/etc/amqp-credentials",
  requiredProtocol: "amqps:",
  replyTimeoutMs: 60_000,
  testTimeoutBufferMs: 10_000,
} as const;

const mountedCredentialFiles = {
  uri: join(messageBrokerTestSettings.credentialsDir, "uri"),
  username: join(messageBrokerTestSettings.credentialsDir, "username"),
  password: join(messageBrokerTestSettings.credentialsDir, "password"),
} as const;

async function openMessageBrokerConnection(
  messageBrokerSettings: MessageBrokerConnectionSettings,
): ReturnType<typeof amqp.connect> {
  const messageBrokerConnection = await amqp.connect(
    messageBrokerSettings.messageBrokerUrl,
    {
      credentials: amqp.credentials.plain(
        messageBrokerSettings.username,
        messageBrokerSettings.password,
      ),
    },
  );
  messageBrokerConnection.on("error", () => {});
  onTestFinished(() => messageBrokerConnection.close().catch(() => {}));

  return messageBrokerConnection;
}

function buildExampleMessageRequest(
  messageBrokerSettings: MessageBrokerConnectionSettings,
  correlationId: string,
): ExampleMessageRequest {
  return {
    exchange: egvpV1MessagingSpec.requestsExchange,
    replyQueue: messageBrokerSettings.replyQueue,
    correlationId,
    payload: { receiver: readReceiverSafeId() },
    properties: {
      contentType: egvpV1MessagingSpec.contentType,
      type: egvpV1MessagingSpec.requestMessageType,
      userId: messageBrokerSettings.username,
      correlationId,
      persistent: true,
    },
  };
}

function readReceiverSafeId(): string {
  const receiverSafeId = process.env["RECEIVER_SAFE_ID"]?.trim();
  if (receiverSafeId === undefined || receiverSafeId === "") {
    throw new Error(
      "Set RECEIVER_SAFE_ID to the SAFE-ID of the EGVP test recipient.",
    );
  }

  return receiverSafeId;
}

const egvpV1MessagingSpec = {
  requestsExchange: "requests",
  replyQueuePrefix: "replies.",
  contentType: "application/json",
  requestMessageType: "de.justiz.basisdienst.erv.send-egvp-example-message.v1",
  replyMessageType: "de.justiz.basisdienst.erv.egvp-message-sent.v1",
} as const;

async function listenForReply(
  confirmChannel: Pick<ConfirmChannel, "ack" | "consume" | "on">,
  request: ExampleMessageRequest,
) {
  const pendingReply = Promise.withResolvers<ConsumeMessage>();
  pendingReply.promise.catch(() => {});

  confirmChannel.on("error", (error: unknown) => {
    pendingReply.reject(error);
  });

  const timeoutSignal = AbortSignal.timeout(
    messageBrokerTestSettings.replyTimeoutMs,
  );

  timeoutSignal.addEventListener(
    "abort",
    () => {
      pendingReply.reject(
        new Error(
          `Timed out after ${messageBrokerTestSettings.replyTimeoutMs}ms waiting for reply on "${request.replyQueue}".`,
        ),
      );
    },
    { once: true },
  );

  await confirmChannel.consume(
    request.replyQueue,
    (incomingMessage) => {
      if (incomingMessage === null) {
        pendingReply.reject(
          new Error(
            `Reply consumer for "${request.replyQueue}" was cancelled.`,
          ),
        );
        return;
      }

      if (incomingMessage.properties.correlationId === request.correlationId) {
        confirmChannel.ack(incomingMessage);
        pendingReply.resolve(incomingMessage);
      }
    },
    { noAck: false },
  );

  return { promise: pendingReply.promise };
}

async function publishRequest(
  confirmChannel: Readonly<Pick<ConfirmChannel, "publish" | "waitForConfirms">>,
  request: ExampleMessageRequest,
) {
  confirmChannel.publish(
    request.exchange,
    "",
    Buffer.from(JSON.stringify(request.payload)),
    request.properties,
  );

  await confirmChannel.waitForConfirms();
}

type MessageBrokerCredentials = {
  readonly uri: string;
  readonly username: string;
  readonly password: string;
};

type MessageBrokerConnectionSettings = {
  readonly messageBrokerUrl: string;
  readonly username: string;
  readonly password: string;
  readonly replyQueue: string;
};

type ExampleMessageRequest = {
  readonly exchange: string;
  readonly replyQueue: string;
  readonly correlationId: string;
  readonly payload: {
    readonly receiver: string;
  };
  readonly properties: {
    readonly contentType: string;
    readonly type: string;
    readonly userId: string;
    readonly correlationId: string;
    readonly persistent: boolean;
  };
};
