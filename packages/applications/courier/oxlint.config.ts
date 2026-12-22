import { base, effect } from "oxlint-configuration";
import type { OxlintConfig } from "oxlint"; // Notice Oxlint is installed via Devbox.

export default {
  extends: [base, effect],
} satisfies OxlintConfig;
