---
name: lean-proportional-verification
description: Use when selecting tests, checks, reviews, or validation for a change; choose the smallest evidence set that adequately covers the change and its risks.
---

# Lean Proportional Verification

## Procedure

1. Identify what behavior changed and the failure modes introduced by that change.
2. Run the narrowest relevant test or static check first.
3. Expand to integration, regression, type, build, fuzz, invariant, performance, or security checks when the changed surface and risk justify them or acceptance criteria require them.
4. Reuse existing test fixtures and infrastructure. Add tests for new behavior and regressions rather than duplicating broad suites.
5. Do not run unrelated suites, benchmarks, formatters, or audits solely for activity or appearances.
6. Record exact commands and observed outcomes. Distinguish PASS, FAIL, and NOT RUN.
7. If a required check cannot run, explain the blocker and what evidence remains missing.

## Non-negotiable verification

Never reduce checks for smart-contract security, financial transfers, authentication, authorization, cryptography, secrets, data migrations, or destructive operations merely to save tokens or time. A low-cost test is not a substitute for a required high-assurance review.

## Avoid

- Claiming unexecuted checks passed.
- Treating compilation as proof of runtime correctness.
- Running the same successful suite repeatedly without a change that invalidates its result.
