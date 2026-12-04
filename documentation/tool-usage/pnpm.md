# Pnpm

[Related Decision Record](../decision-records/0022-use-pnpm-as-package-manager-for-runtime-dependencies.md)

[Pnpm](https://pnpm.io) is the package manager for runtime dependencies on the
NodeJS platform in this repository. It is complementary to the [reproducible
development environment](./devbox.md).

## Usage

Pnpm itself just be used directly as typical. However, it is also explicitly
wired into the usage with the [central workflow orchestrator](./task.md). The
`setup` task automatically installs runtime dependencies and building will also
take care of up-to-date node modules.

We explicitly do **not** use `scripts` within the `package.json` and have pnpm
run them. We deliberately stick to tasks with the workflow orchestrator, which
are also used in continuous integration pipelines.

## Ensure Matching Devbox Versions

To improve compatibility, we fix the Pnpm version. It is declared in workspace
root [package.json](../../packages/package.json) and the pnpm [configuration file](../../packages/pnpm-workspace.yaml).
Pnpm itself is installed in the development environment, this just communicates
the expected version for reproducible results and enforces a match between both.
