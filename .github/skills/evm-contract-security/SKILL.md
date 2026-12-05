---
name: evm-contract-security
description: Performs threat modelling and adversarial review of MultiSend Solidity contracts, token interactions, fees, Permit, callbacks, ownership and deployment assumptions. Use before merging contract changes or preparing a release.
---

# EVM Contract Security Review

## Review method
1. Read docs/02, docs/05 and docs/06.
2. Identify every external/public state-changing entry point and every external call.
3. Trace asset flow and state changes for success and revert paths.
4. Check all inputs, array bounds, arithmetic, fee quotes, msg.value and authorization.
5. Analyse ERC-20 behavior, allowance races, Permit domain/nonces/deadline/replay/front-run.
6. Analyse ETH recipient and treasury callbacks, reentrancy and atomic rollback.
7. Analyse owner powers, token allowlist changes, pause, treasury change and immutable deployment assumptions.
8. Assess gas growth and practical limits at 100/500 recipients.
9. Verify tests cover each identified attack path.
10. Separate proven defects from assumptions and missing evidence.

## Severity
- Critical: direct loss/control of user funds or protocol-wide compromise.
- High: likely substantial loss, unauthorized transfers, broken accounting or bypass of core controls.
- Medium: exploitable under meaningful constraints or material reliability/security failure.
- Low: limited impact or difficult exploitation.
- Informational: hardening, clarity, monitoring or documentation.

## Finding format
- Severity and concise title
- File and line/function
- Preconditions
- Attack sequence
- Impact
- Recommended remediation
- Regression test

## Rules
Reviewers must be read-only. Do not equate OpenZeppelin use, passing unit tests or static analysis with an audit. Do not state “secure” without defining scope and evidence. Mainnet release requires independent human security review.
