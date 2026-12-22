import { HealthServer, StartupProbe } from "./health.ts";
import { Effect } from "effect";
import { NodeRuntime } from "@effect/platform-node";

const application = Effect.gen(function* () {
  const probe = yield* StartupProbe;
  yield* probe.markReady;
  yield* Effect.never;
});

const main = application.pipe(Effect.provide(HealthServer));

// oxlint-disable-next-line vitest/require-hook -- false positive
NodeRuntime.runMain(main);
