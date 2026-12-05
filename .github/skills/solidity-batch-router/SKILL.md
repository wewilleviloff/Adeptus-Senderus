---
name: solidity-batch-router
description: Implements or modifies the MultiSend v1 Solidity router, including atomic ETH/ERC-20 batches, fee tiers, treasury routing, allowlisting, pause and EIP-2612. Use for all contract source changes.
---

# Solidity Batch Router

## Source of truth
Read docs/02-SMART-CONTRACT.md, docs/03-FEES-AND-NETWORKS.md and docs/06-SECURITY-AND-OPERATIONS.md.

## Implementation procedure
1. Inspect the current Foundry project, compiler settings, dependency lock and existing ABI.
2. Compare required public functions, parameter order/types, return values, events and custom errors with the specification.
3. Implement shared validation once and keep checks-effects-interactions/reentrancy reasoning explicit.
4. Use SafeERC20 for token transferFrom.
5. Pull ERC-20 directly from msg.sender to each recipient; do not custody tokens.
6. For ETH, use bounded-recipient low-level calls under nonReentrant; revert the entire batch if any recipient fails.
7. Require exact msg.value and check fee schedule version/cap.
8. Route non-zero fee to the current treasury in the same transaction.
9. Implement EIP-2612 permit only with msg.sender as owner, address(this) as spender and exact batch total; tolerate permit failure only when allowance is already sufficient.
10. Keep allowlist, pause, fee updates and two-step treasury/owner operations explicit.
11. Add tests for both success and revert behavior for every external state-changing method.

## Required invariants
- full distribution or full revert;
- exact fee paid, never percentage-of-value;
- no stranded user token balances;
- no overpayment retained;
- no arbitrary owner token withdrawal;
- no unlimited Permit allowance;
- no unreviewed non-standard token support.

## Before finishing
Run forge fmt --check, forge build, focused tests and full forge test. Compare generated ABI against docs/02. Report gas benchmark results for configured limits. Never deploy or broadcast.
