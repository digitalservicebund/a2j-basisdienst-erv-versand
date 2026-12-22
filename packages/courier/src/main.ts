import { Console, Effect } from "effect";

const main = Console.log("Hello World!");

if (!import.meta.vitest) {
  Effect.runSync(main);
}

if (import.meta.vitest) {
  const { describe, expect } = import.meta.vitest;
  const { it } = await import("@effect/vitest");
  const { TestConsole } = await import("effect/testing");

  describe("Courier", () => {
    it.effect("prints Hello World", () =>
      Effect.gen(function* () {
        yield* main;
        expect(yield* TestConsole.logLines).toEqual(["Hello World!"]);
      }),
    );
  });
}
