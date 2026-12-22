import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    watch: false,
    projects: ["{applications,libraries}/*/vitest.config.ts"],
  },
});
