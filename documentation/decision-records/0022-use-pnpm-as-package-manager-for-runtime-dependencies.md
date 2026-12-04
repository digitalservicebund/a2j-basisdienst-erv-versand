---
status: accepted
date: 2026-10-12
decision-makers: Thore Straßburg, Pram Gurusinga
---

# Use Pnpm as Package Manager for Runtime Dependencies

## Context and Problem Statement

Based on an earlier decision, we use TypeScript to implement workloads and
internally shared libraries. Therefore, we need a package manager for our
runtime dependencies. It will be complementary to the development environment we
have already set up.

Which package manager should we use to manage runtime dependencies?

## Decision Drivers

- Alignment with the company's internal tech radar.
- Fast dependency installation for local work and continuous integration pipelines.
- Sensible defaults for supply chain security.
- Effective workspace handling with version catalog for shared dependencies.

## Decision Outcome

Chosen option: "pnpm", because it is the default choice based on the company
internals tech radar, without the need for an alternative. It has proven to be
a fast and secure package manager with a good developer experience. Pnpm has
excellent workspace support with dependency catalog, clean internal package
linking, and strict dependency isolation.
