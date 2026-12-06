---
name: lean-reuse-first
description: Use before adding a dependency, module, service, helper, component, abstraction, or new implementation; first locate existing project capabilities that can satisfy the requirement.
---

# Lean Reuse First

## Procedure

1. Search the relevant module and its direct callers for an existing implementation or established project pattern.
2. Check existing dependencies and native framework/platform APIs before proposing a new package or service.
3. Inspect only the candidate implementation far enough to confirm behavior, constraints, and suitability.
4. Reuse or extend the existing implementation when it meets the requirement without creating harmful coupling.
5. Add a new implementation only when the existing one is absent, unsuitable, or unsafe. Record the specific reason in one sentence.
6. When two viable options exist, prefer the one with fewer new dependencies, fewer moving parts, and lower maintenance cost, provided quality and requirements remain equivalent.

## Avoid

- Exhaustive repository scans without a concrete search target.
- Replacing a working implementation for stylistic preference.
- Introducing wrappers around APIs that are already simple to use.
- Installing a package for functionality already present.
- Reusing code whose security, correctness, license, or compatibility is not established.
