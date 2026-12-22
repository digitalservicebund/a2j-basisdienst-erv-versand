import type { OxlintConfig } from "oxlint"; // Notice Oxlint is installed via Devbox.
import { base } from "oxlint-configuration";

export default {
  extends: [base],
} satisfies OxlintConfig;
