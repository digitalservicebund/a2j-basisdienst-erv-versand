import { Console, Effect } from "effect";

const main = Console.log("Hello, World!");

// oxlint-disable-next-line vitest/require-hook -- false positive
Effect.runSync(main);
