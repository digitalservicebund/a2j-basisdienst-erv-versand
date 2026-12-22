import { Config, Context, Effect, Layer, Ref } from "effect";
import { HttpRouter, HttpServerResponse, HttpStatus } from "effect/http";
import { NodeHttpServer } from "@effect/platform-node";
import { createServer } from "node:http";

export const HealthServer = Layer.unwrap(
  Effect.gen(function* () {
    const { port } = yield* Configuration;

    return HttpRouter.serve(HealthRoutes).pipe(
      Layer.provide(NodeHttpServer.layer(createServer, { port })),
      Layer.provideMerge(StartupProbe.layer),
    );
  }),
);

export class StartupProbe extends Context.Service<StartupProbe>()(
  "StartupProbe",
  {
    make: Effect.gen(function* () {
      const isReadyState = yield* Ref.make(false);

      return {
        isReady: Ref.get(isReadyState),
        markReady: Ref.set(isReadyState, true),
      };
    }),
  },
) {
  static readonly layer = Layer.effect(this, this.make);
}

const HealthRoutes = HttpRouter.use(
  Effect.fn(function* (rootRouter) {
    const router = rootRouter.prefixed("/health");
    const probe = yield* StartupProbe;

    yield* router.add(
      "GET",
      "/startup",
      Effect.map(probe.isReady, (isReady) =>
        HttpServerResponse.empty({
          status: HttpStatus.fromLiteral(
            isReady ? "NoContent" : "ServiceUnavailable",
          ),
        }),
      ),
    );

    yield* router.add(
      "GET",
      "/liveness",
      HttpServerResponse.empty({
        status: HttpStatus.fromLiteral("NoContent"),
      }),
    );
  }),
);

const Configuration = Config.all({
  port: Config.Port("PORT"),
}).pipe(Config.nested("HEALTH_SERVER"));

if (import.meta.vitest) {
  const { describe, expect } = import.meta.vitest;
  const { it } = await import("@effect/vitest");

  describe("health", () => {
    describe("HealthServer", async () => {
      it.effect("reports to be always alive", () =>
        Effect.gen(function* () {
          const response = yield* HttpClient.get("/health/liveness");
          expect(response.status).toBe(204);
        }).pipe(Effect.provide(TestServer)),
      );

      it.effect("reports to be not started initially", () =>
        Effect.gen(function* () {
          const response = yield* HttpClient.get("/health/startup");
          expect(response.status).toBe(503);
        }).pipe(Effect.provide(TestServer)),
      );

      it.effect("reports to be started after probe marked ready", () =>
        Effect.gen(function* () {
          const probe = yield* StartupProbe;
          yield* probe.markReady;
          const response = yield* HttpClient.get("/health/startup");
          expect(response.status).toBe(204);
        }).pipe(Effect.provide(TestServer)),
      );

      const { HttpClient } = await import("effect/http");

      const TestServer = HttpRouter.serve(HealthRoutes).pipe(
        Layer.provideMerge(NodeHttpServer.layerTest),
        Layer.provideMerge(StartupProbe.layer),
      );
    });

    describe("StartupProbe", () => {
      it.effect("is not ready initially", () =>
        Effect.gen(function* () {
          const probe = yield* StartupProbe;
          expect(yield* probe.isReady).toBe(false);
        }).pipe(Effect.provide(StartupProbe.layer)),
      );

      it.effect("changes the state to ready after marking it", () =>
        Effect.gen(function* () {
          const probe = yield* StartupProbe;
          yield* probe.markReady;
          expect(yield* probe.isReady).toBe(true);
        }).pipe(Effect.provide(StartupProbe.layer)),
      );
    });
  });
}
