import { defineConfig } from "vitest/config";

// oxlint-disable-next-line no-default-export -- Required by Vitest.
export default defineConfig({
  test: {
    watch: false,
    projects: ["courier/"],
  },
});
