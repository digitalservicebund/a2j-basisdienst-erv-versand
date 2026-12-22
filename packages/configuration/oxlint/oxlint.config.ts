import type { OxlintConfig } from "oxlint"; // Notice Oxlint is installed via Devbox.
import { base } from "./configurations.ts";

export default {
  extends: [base],
  rules: {
    "import/consistent-type-specifier-style": ["error", "prefer-top-level"], // Otherwise, parsing fails.
  },
} satisfies OxlintConfig;
