---
name: react-wallet-flow
description: Implements the MultiSend React wallet connection, chain switching, balance and allowance reads, simulation, approval/Permit, transaction submission and receipt state machine using wagmi and viem.
---

# React Wallet Flow

## Read first
Read docs/04-FRONTEND.md and docs/02-SMART-CONTRACT.md. Confirm the actual ABI and deployment registry before coding.

## Flow
1. Connect via configured injected, WalletConnect and Coinbase connectors; surface Safe only in supported Safe contexts.
2. Verify wallet chain ID against the selected network and deployment manifest.
3. On account/chain changes, invalidate balances, allowance, token support, fee quote and simulation.
4. Read maxRecipients, paused, isTokenSupported and getServiceFee(count) from the connected deployment.
5. Read ERC-20 balance and allowance in base units.
6. If allowance is insufficient, use exact approve or explicitly configured/tested EIP-2612.
7. Build exact arguments and native msg.value.
8. Simulate with viem simulateContract and estimate gas for that exact request.
9. Display separate rows for distribution, service fee and network gas.
10. Re-check account, chain and fee schedule version before submission.
11. Submit the simulated write; wait for transaction receipt.
12. Mark success only on successful receipt; decode reverts and export the final batch report.

## State machine
editing -> validating -> ready -> approval signature/pending OR permit signature -> batch signature/pending -> confirmed/reverted.

Also support rejected_by_user, wrong_network, rpc_error and replaced_or_dropped. Preserve the input on user rejection and never automatically retry a write.

## Rules
- bigint for all token values.
- No hardcoded authoritative service fee.
- USD conversion is display-only with timestamp/source.
- No private keys, seed phrases or raw signatures in logs.
- No hidden approval, no silent chunking, no success on tx hash alone.
