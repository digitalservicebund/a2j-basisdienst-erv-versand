import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    watch: false,
    include: ["./src/**/*.test.ts"],
    testTimeout: 5 * 60 * 1000, // 5 minutes
    fsModuleCache: false, // Does not work when bundled into OCI image due to read-only restrictions.
  },
});
