import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    watch: false,
    restoreMocks: true,
    projects: [
      {
        test: {
          name: "unit",
          includeSource: ["src/**/*.ts"],
        },
      },
    ],
  },
});
