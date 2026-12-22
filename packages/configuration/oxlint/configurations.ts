import type { OxlintConfig } from "oxlint"; // Notice Oxlint is installed via Devbox.

export const base = {
  plugins: ["typescript", "unicorn", "oxc", "import", "vitest"],
  categories: {
    correctness: "error",
    suspicious: "error",
    pedantic: "error",
    perf: "error",
    style: "error",
  },
  options: {
    typeAware: true,
    reportUnusedDisableDirectives: "error",
  },
  rules: {
    // Adaptions to rules enabled by categories:
    "unicorn/filename-case": "off", // Undecided yet, gonna add ls-lint soon
    "unicorn/prefer-string-raw": "off", // Breaks static literal type inference.
    "unicorn/number-literal-case": "off", // Conflict with Prettier formatting.
    "unicorn/consistent-function-scoping": "off", // Too many false positives (e.g. in-source tests).
    "eslint/sort-keys": "off", // Developer curated sorting can highly increase readability.
    "eslint/no-ternary": "off", // Ternaries can simplify code and increase readability.
    "eslint/no-magic-numbers": "off", // Too many false positives that reduce quality.
    "eslint/max-statements": "off", // Unsuited metric to actually reduce complexity.
    "eslint/no-inline-comments": "off", // They actually reduce risk of rotting.
    "eslint/max-lines": ["error", 400], // In-source tests demand more lines (default is 300).
    "eslint/no-inner-declarations": "off", // In-source tests sometimes need this.
    "import/no-named-export": "off", // Strongly believe in named exports for better imports.
    "import/prefer-default-export": "off", // Strongly believe in named exports for better imports.
    "import/exports-last": "off", // Against our design principles of module ordering.
    "import/group-exports": "off", // Against our design principles of module ordering.
    "import/consistent-type-specifier-style": ["error", "prefer-inline"], // Conflict with no-duplicate-imports.
    "func-style": ["error", "declaration"],

    // Manually enabled rules from the 'restriction' category:
    "typescript/no-explicit-any": "error", // Against our strong type-driven development approach.
    "typescript/no-non-null-assertion": "error", // Against our strong type-driven development approach.
    "eslint/no-empty": "error", // Usually a code smell of unfinished work.
    "eslint/no-eq-null": "error", // Require type checking operator for security.
    "oxc/no-barrel-file": "error", // Can hurt upstream builds for performance and tree-shaking.
    "oxc/no-const-enum": "error", // Our enumerations must remain usable by library users.
    "import/no-cycle": "error", // Avoid confusing bugs due to weak architecture.
    "import/no-relative-parent-imports": "error", // Avoid such dependencies or use path alias.
    "import/no-default-export": "error", // We prefer named imports/exports for controlled naming.

    // Team individual preferences, non restrictive, unforced:
    "import/no-nodejs-modules": ["off"], // All packages run in the Node.js runtime environment.
    "typescript/consistent-type-definitions": ["off"], // There are good reasons for both.
    "typescript/prefer-readonly-parameter-types": [
      "error",
      {
        ignoreInferredTypes: true,
      },
    ], // Else it becomes painful in functional chains like .map().filter()
    "eslint/max-params": ["error", { max: 8 }], // Real world code can still be clean with more than 3 (default) parameters
    "vitest/no-importing-vitest-globals": "off", // Conflict with vitest/prefer-importing-vitest-globals; both are enabled by "style": "error", causing both importing and omitting Vitest globals to fail.
    "vitest/prefer-describe-function-title": "error", // More explicit and refactoring advantages.
  },
  overrides: [
    {
      files: ["*.config.ts"],
      rules: {
        "import/consistent-type-specifier-style": ["error", "prefer-top-level"], // Otherwise, parsing fails.
        "import/no-default-export": "off", // Commonly required
      },
    },
  ],
} satisfies OxlintConfig;

export const effect = {
  rules: {
    "eslint/func-names": "off", // E.g., unnamed generator function are idiomatic.
    "eslint/new-cap": [
      "error",
      {
        capIsNewExceptions: ["Service", "Port"],
      },
    ],
    "unicorn/no-array-method-this-argument": "off", // E.g., Effect.map()
  },
} satisfies OxlintConfig;
