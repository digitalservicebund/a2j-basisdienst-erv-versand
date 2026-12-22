import { startVitest } from "vitest/node";
import { tmpdir } from "node:os";

await runTests();

async function runTests(): Promise<void> {
  /*
   * Vitest writes a state file under $HOME. In some minimal OCI image
   * environments, there is no writable home available.
   */
  process.env["HOME"] = tmpdir();

  const runningVitestInstance = await startVitest([], {
    run: true,
    config: false,
    include: ["./src/**/*.test.ts"],
    testTimeout: 5 * 60 * 1000, // 5 minutes
    fsModuleCache: false, // Does not work when bundled into OCI image due to read-only restrictions.
  });

  await runningVitestInstance?.close();
}
