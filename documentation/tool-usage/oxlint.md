# Oxlint

[Related Decision Record](../decision-records/0023-lint-typescript-files-with-oxlint.md)

[Oxlint](https://github.com/oxc-project/oxc) is used to semantically validate TypeScript files.

## Use Through Task

Oxlint is wired into the `task check` and `task fix`.

## Let Oxlint Discover Files

For repository-wide runs, Task invokes Oxlint on the repository root and lets
Oxlint discover matching files. When a file list is provided on the
command-line, Task only routes the TypeScript linting task when the list
contains `.ts` or `.tsx` files.

The `--no-error-on-unmatched-pattern` flag prevents errors when a supplied
TypeScript path does not match a file.

## Stick with Defaults

We aim to stick with the sensible default configuration for all rules by the
public community where possible. Deviations should be done for good reasons
only, which must be documented in the configuration file itself.

## Apply Fixes Explicitly

The fix task currently runs Oxlint with `--fix` and `--fix-suggestions`. This
keeps the full automatic fix behavior behind `task fix:lint`, while
`task check:lint` stays read-only.
