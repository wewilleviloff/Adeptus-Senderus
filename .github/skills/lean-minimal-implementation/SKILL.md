---
name: lean-minimal-implementation
description: Use when designing or changing implementation, architecture, APIs, schemas, UI components, or dependencies; optimize for the smallest complete and maintainable solution.
---

# Lean Minimal Implementation

## Procedure

1. Start from the current architecture and the explicit acceptance conditions.
2. Identify the smallest coherent set of files and interfaces that can satisfy them.
3. Prefer existing conventions and simple control flow over new layers, factories, registries, plugin systems, or generic frameworks.
4. Add an abstraction only when it removes real duplication, isolates a meaningful boundary, or is required for testability or safety.
5. Keep the diff focused. Do not reformat, rename, migrate, or refactor unrelated code.
6. Avoid speculative extensibility, unrequested options, duplicate state, redundant validation, and defensive code that protects against impossible states without a concrete risk.
7. Preserve compatibility and error handling where the contract requires them.
8. Review the final diff for unnecessary files, dependencies, branches, configuration, and comments.

## Decision rule

Choose the simplest solution that fully satisfies the specification and remains safe to operate and maintain—not merely the solution with the fewest lines.

## Avoid

- Premature generalization.
- One-use helper layers with no meaningful boundary.
- Unrequested feature additions.
- Large rewrites when a targeted patch is sufficient.
