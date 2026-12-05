---
name: chain-fee-config
description: Maintains MultiSend v1 EVM network, token, fee tier and deployment configuration, ensuring chain IDs and contract reads stay authoritative.
---

# Chain and Fee Configuration

## Supported chains
- Ethereum Mainnet: chain ID 1, cap 100.
- Base: chain ID 8453, cap 500.
- Arbitrum One: chain ID 42161, cap 500.
- OP Mainnet: chain ID 10, cap 500.

Testnets are Sepolia 11155111, Base Sepolia 84532, Arbitrum Sepolia 421614 and OP Sepolia 11155420.

## Fee policy
- 1–10 recipients: free.
- Ethereum: 11–50 target $0.49; 51–100 target $0.79.
- L2: 11–100 target $0.19; 101–300 target $0.39; 301–500 target $0.59.
- The on-chain schedule stores native units (wei); getServiceFee returns exact fee and schedule version.
- USD targets are translated to wei by an operator with integer/rational arithmetic and round-up. No oracle controls contract execution.
- The UI displays exact wei/native fee; USD is only an indicative quote.
- Never hard-code fee values as authoritative in the frontend.

## Token rules
Use only curated allowlisted tokens. Native Circle USDC and bridged USDC.e are different assets. Verify chain/address/issuer, decimals, bytecode/implementation, transfer behavior and Permit support independently for each chain.

## Deployment registry
Use explicit chainId -> address entries. Missing address means disabled. Never infer addresses from another deployment. On startup verify chain ID and bytecode; before enabling a chain compare on-chain max recipients, treasury, fee tiers/version, pause and token allowlist with config.

## Output
For each config change report source/evidence, chain ID, token address, decimals, exact fee wei, version expectation, deployment status and tests. Never invent values.
