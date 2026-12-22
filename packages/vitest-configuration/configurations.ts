import { defineConfig } from "vitest/config";

export const baseConfiguration = defineConfig({
  test: {
    watch: false,
    restoreMocks: true,
    passWithNoTests: true,
    projects: [
      {
        test: {
          name: "unit",
          include: [],
          includeSource: ["src/**/*.ts"],
        },
      },
      {
        test: {
          name: "integration",
          include: ["./test/**/*.ts"],
        },
      },
    ],
  },
});
