---
name: MultiSend Frontend Rules
description: Path-scoped rules for the React MultiSend application.
applyTo: "web/src/**/*.{ts,tsx}"
---

Follow docs/04-FRONTEND.md and docs/05-ACCEPTANCE-CRITERIA.md.

- TypeScript strict mode; prefer explicit types for chain, token, recipient and transaction state.
- Use bigint + viem parseUnits/formatUnits for all token amount operations.
- Never use parseFloat or floating-point arithmetic for token amounts or totals.
- Parse pasted/uploaded recipient data locally. Do not transmit recipient lists to an API.
- Read fee, fee schedule version, max recipients, token allowlist and paused state from the connected deployment.
- Invalidate reads/simulations when account, chain, asset, input, allowance, fee version or deployment changes.
- Simulate exact contract arguments and msg.value before enabling Send.
- Wait for receipt status before showing success; a transaction hash is only pending.
- Never claim one on-chain transaction if approval is still required.
- Keep service fee, network gas and distribution value separate in the UI.
- Never silently split an oversized batch.
