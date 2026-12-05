# MultiSend v1 — Fees and Network Configuration

- Pricing design date: 2026-12-05
- All chain and token information must be re-verified immediately before production deployment.

## 1. Supported networks

| Name | Chain ID | Native gas asset | Explorer | Type | v1 recipient cap |
|---|---:|---|---|---|---:|
| Ethereum Mainnet | 1 | ETH | https://etherscan.io | L1 | 100 |
| Base Mainnet | 8453 | ETH | https://basescan.org | L2 | 500 |
| Arbitrum One | 42161 | ETH | https://arbiscan.io | L2 | 500 |
| OP Mainnet | 10 | ETH | https://optimistic.etherscan.io | L2 | 500 |

Use canonical chain objects from viem/chains where available, but assert chain IDs against this table in tests. The wallet's actual chain ID must match the selected deployment before any contract interaction.

### 1.1 Testnets

| Mainnet target | Testnet | Chain ID | Explorer |
|---|---|---:|---|
| Ethereum | Sepolia | 11155111 | https://sepolia.etherscan.io |
| Base | Base Sepolia | 84532 | https://sepolia.basescan.org |
| Arbitrum One | Arbitrum Sepolia | 421614 | https://sepolia.arbiscan.io |
| OP Mainnet | OP Sepolia | 11155420 | https://sepolia-optimism.etherscan.io |

Test deployments must not be confused with mainnet deployments. Testnet contracts should normally be configured with zero service fee for product testing; non-zero fee behavior must be tested on local fixtures or a dedicated test deployment.

## 2. RPC policy

- Do not hard-code one public RPC URL as the only production endpoint.
- Configure a primary and fallback RPC per chain through environment variables or an RPC provider configuration.
- Use a provider with documented rate limits and monitoring for production.
- Public community RPCs may be used for development but must not be treated as an uptime guarantee.
- RPC URLs and API keys must not be committed to Git.
- On each request, verify that the RPC chain ID equals the selected chain ID.

Suggested frontend environment names:

~~~dotenv
VITE_RPC_URL_ETHEREUM=
VITE_RPC_URL_BASE=
VITE_RPC_URL_ARBITRUM=
VITE_RPC_URL_OPTIMISM=
VITE_WALLETCONNECT_PROJECT_ID=
VITE_PRICE_API_BASE_URL=
~~~

If public RPC configuration is used for an MVP, it must be replaceable without a code change.

## 3. Service fee tiers

Fees are fixed per batch tier and do not depend on the number of tokens/ETH being distributed except for the recipient-count tier. Network gas is paid separately by the sender.

### 3.1 Target retail pricing

| Network group | Recipient count | Service fee target |
|---|---:|---:|
| All v1 networks | 1–10 | Free |
| Ethereum Mainnet | 11–50 | $0.49 |
| Ethereum Mainnet | 51–100 | $0.79 |
| Base / Arbitrum / OP | 11–100 | $0.19 |
| Base / Arbitrum / OP | 101–300 | $0.39 |
| Base / Arbitrum / OP | 301–500 | $0.59 |

These are product price targets, not immutable USD charges. The contract collects native ETH; the exact native amount is the fee configured in the deployed contract. The user must see that exact ETH amount before signing.

### 3.2 Why fees are stored in wei

Do not introduce a live price oracle into the contract's critical transaction path in v1.

Each deployment stores fee tiers as native ETH base units (wei). An operator converts the USD target to a native amount and updates the schedule when the market price changes materially.

For each target USD fee:

~~~text
feeWei = ceil(targetUsd * 10^18 / ethUsdPrice)
~~~

In production code, calculate this with integer/rational arithmetic (or a decimal library on the operations side), never JavaScript floating point. Round up to avoid collecting less than the target due to fractional wei.

The contract returns:
- exact feeWei;
- current feeScheduleVersion.

The UI may display a USD estimate from a separately sourced ETH/USD quote. The quote must include a source and timestamp. If the price provider is unavailable or stale, display ETH only; do not block the on-chain quote.

### 3.3 Fee governance and trust

- Fee schedule is chain-specific.
- Any fee update is an on-chain owner transaction and emits FeeScheduleUpdated.
- Production contract owner must be a project-controlled Safe multisig.
- The UI always reads the on-chain schedule; it must not hard-code service fees as authoritative.
- A stale fee version or cap mismatch must stop submission and force quote refresh.
- There is no percentage-of-distribution fee and no hidden fee.
- The contract must require exact msg.value; overpayment is rejected, not retained.

The project must publish a clear "Network gas is separate" statement next to the tariff.

## 4. Profitability model

The service fee is revenue; the sender pays chain gas. The business must still budget for:
- hosting and monitoring;
- RPC provider plans and overages;
- domain and observability;
- support and incident response;
- contract testing and independent review;
- acquisition and payment/accounting overhead outside the on-chain flow.

Illustrative gross service revenue, before business costs:

| Paid batches / month | Average fee $0.45 | Gross revenue |
|---:|---:|---:|
| 100 | $0.45 | $45 |
| 500 | $0.45 | $225 |
| 1,000 | $0.45 | $450 |
| 5,000 | $0.45 | $2,250 |
| 10,000 | $0.45 | $4,500 |

This is a scenario, not a revenue forecast. Free-tier usage does not generate service revenue. Track:
- number of batches by chain and fee tier;
- gross service fees in native asset and USD at execution time;
- failed simulations and reverted transactions;
- average recipients per paid batch;
- RPC/hosting costs;
- net contribution after operating expenses.

## 5. Initial token registry: native Circle USDC

Initial intended token is Circle-issued USDC, 6 decimals, on each v1 chain.

| Network | Token | Decimals | Native USDC contract |
|---|---|---:|---|
| Ethereum Mainnet | USDC | 6 | 0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48 |
| Base Mainnet | USDC | 6 | 0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913 |
| Arbitrum One | USDC | 6 | 0xaf88d065e77c8cC2239327C5EDb3A432268e5831 |
| OP Mainnet | USDC | 6 | 0x0b2C639c533813f4Aa9D7837CAf62653d097Ff85 |

Canonical issuer source: [Circle — USDC contract addresses](https://developers.circle.com/stablecoins/usdc-contract-addresses).

Important:
- USDC.e and other bridged representations are different assets, not aliases for native USDC.
- Never select a token by symbol alone.
- Verify bytecode, token metadata, decimals, explorer page, and issuer reference before allowlisting.
- This table is a configuration baseline, not a substitute for a final on-chain verification.

## 6. Permit support registry

Permit is configured per token and chain. Do not assume every token called USDC supports the same EIP-2612 domain or method.

Recommended registry fields:

~~~ts
type TokenConfig = {
  chainId: number;
  address: string;
  symbol: string;
  decimals: number;
  issuer: string;
  permit:
    | { type: "none" }
    | { type: "eip2612"; domainName: string; domainVersion: string };
  contractDeploymentAllowlisted: boolean;
  verificationUrl: string;
};
~~~

For each token, set permit.type = eip2612 only after all of the following:
- nonces(owner) and DOMAIN_SEPARATOR() behavior is verified;
- EIP-712 domain name/version are confirmed;
- a real signature is accepted in a fork/integration test;
- the Permit transaction path works for EOA wallets;
- fallback allowance path remains available.

If these requirements are not completed, configure permit.type = none and use standard approval.

## 7. Per-chain contract deployment manifest

The production app must read one explicit deployment manifest. Do not derive addresses from a deployment address pattern or assume identical addresses across chains.

Example shape:

~~~ts
export const deployments = {
  1: {
    name: "Ethereum",
    multiSend: undefined, // fill only after verified deployment
    explorer: "https://etherscan.io",
    maxRecipientsExpected: 100,
  },
  8453: {
    name: "Base",
    multiSend: undefined,
    explorer: "https://basescan.org",
    maxRecipientsExpected: 500,
  },
  42161: {
    name: "Arbitrum One",
    multiSend: undefined,
    explorer: "https://arbiscan.io",
    maxRecipientsExpected: 500,
  },
  10: {
    name: "OP Mainnet",
    multiSend: undefined,
    explorer: "https://optimistic.etherscan.io",
    maxRecipientsExpected: 500,
  },
} as const;
~~~

Do not enable a network in production until:
- deployment address is present;
- runtime chain ID is verified;
- bytecode and ABI are verified;
- block explorer source verification is complete;
- token allowlist and fee schedule have been checked on-chain;
- a small-value smoke test is successful.

## 8. Network-specific gas notes

- Ethereum Mainnet: L1 execution gas dominates; a single batch reduces repeated transaction overhead, but still performs one token transfer per recipient.
- Base / OP Mainnet: total cost includes L2 execution and data-related components.
- Arbitrum One: gas/fee estimation must use the chain RPC; do not model the fee using only an Ethereum gas-price formula.
- Compare batch cost with individual transfer estimates only as an estimate. Do not advertise a fixed percentage saving before benchmarking the exact supported token and recipient pattern.

## 9. Source references

- [Solidity 0.8.39 release](https://www.soliditylang.org/blog/2026/11/19/solidity-0.8.39-release-announcement/)
- [OpenZeppelin Contracts npm package](https://www.npmjs.com/package/@openzeppelin/contracts)
- [OpenZeppelin Contracts 5.x ERC-20 and Permit documentation](https://docs.openzeppelin.com/contracts/5.x/api/token/erc20)
- [Base chain ID documentation](https://docs.base.org/base-chain/api-reference/ethereum-json-rpc-api/eth_chainId)
- [Arbitrum chain information](https://docs.arbitrum.io/chain-info)
- [Ethereum network overview](https://ethereum.org/developers/docs/networks/)
- [Circle USDC contract addresses](https://developers.circle.com/stablecoins/usdc-contract-addresses)
- [EIP-2612](https://eips.ethereum.org/EIPS/eip-2612)
