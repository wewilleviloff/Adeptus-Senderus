---
name: release-readiness
description: Prepares evidence-based MultiSend v1 testnet and production release checklists, verifying build artifacts, chain deployments, configuration, security review and operational controls.
---

# Release Readiness

## Required evidence
- Reproducible build and locked compiler/dependencies.
- Contract tests: unit, fuzz, invariant, integration and gas reports.
- Independent contract security review; Critical/High findings resolved.
- Verified source and constructor args on each enabled explorer.
- Explicit chain ID and deployment address per environment.
- On-chain fee schedule/version, recipient cap, treasury, owner, pause and token allowlist checked against manifests.
- Token issuer references and Permit compatibility verified per token/chain.
- Frontend lint, typecheck, unit, E2E and production build.
- RPC uptime/config and alerting.
- Incident pause/disable procedure.
- Public disclosure of fee, gas, atomicity and admin privileges.

## Procedure
1. Start from a clean git tree and pinned commit.
2. Run build and all test commands.
3. Compare ABI and deployed bytecode metadata.
4. Check each chain independently; no inferred cross-chain address.
5. Run a small testnet smoke test using test assets.
6. Verify event, receipt, treasury fee and recipient balances.
7. Confirm production owner and treasury are the intended public addresses; never request signing secrets.
8. Produce GO/NO-GO and explicit blockers.

## Safety
Never run production broadcast, cast send, treasury change or real-fund transfer. Testnet broadcasts require human review. Mainnet release requires explicit human GO and independent audit sign-off. A successful frontend build is not a release.
