# Adeptus Senderus — MultiSend v1

**Mass token transfers. One batch. Low fee.**

A non-custodial EVM application for sending ETH or one ERC-20 token to many recipients in a single atomic transaction.

> This repository currently contains the v1 product and engineering specification. It is not a deployed or audited product. Do not send mainnet funds to any address until contracts are implemented, tested, independently reviewed, deployed, and verified.

## v1 scope

- Networks: Ethereum Mainnet, Base, Arbitrum One, OP Mainnet.
- Assets: native ETH and allowlisted standard ERC-20 tokens.
- One contract deployment per network; identical source code and chain-specific configuration.
- One atomic transaction per batch.
- ERC-20 allowance flow and optional EIP-2612 Permit.
- React 19 + TypeScript web application; no Telegram integration in v1.
- No accounts, custody, internal balances, subscriptions, Merkle claims, or automatic multi-transaction batching.

## Documents

| Document | Contents |
|---|---|
| [Product and system specification](docs/01-TECHNICAL-SPECIFICATION.md) | Scope, user flow, architecture, functional requirements |
| [Smart contract specification](docs/02-SMART-CONTRACT.md) | Exact Solidity ABI, state, fees, events, errors, security behavior |
| [Fees and networks](docs/03-FEES-AND-NETWORKS.md) | Tariffs, wei conversion, chain IDs, deployment and token registry |
| [React frontend specification](docs/04-FRONTEND.md) | UI, parsing, wallet connection, simulation, transaction lifecycle |
| [Acceptance criteria](docs/05-ACCEPTANCE-CRITERIA.md) | Contract, frontend, integration and release gates |
| [Security and operational model](docs/06-SECURITY-AND-OPERATIONS.md) | Threat model, admin powers, deployment and monitoring |
| [Architecture decisions](docs/07-DECISIONS.md) | Explicit v1 decisions and deferred features |
| [Agentic development workflow](docs/08-AGENTIC-DEVELOPMENT-WORKFLOW.md) | Agents, skills, hooks, phased commands and release gates |
| [LEAN-AGENT policy](docs/09-LEAN-AGENT.md) | Always-on execution policy, on-demand skills, subagent hook and VS Code setup |

## AI development tooling

Workspace Copilot agents, Agent Skills, repository hooks, path-specific instructions and verification tests are stored under [.github/](.github/). The Lean execution policy is automatically applied through AGENTS.md and Copilot instructions; it does not require a slash command. See [the development workflow](docs/08-AGENTIC-DEVELOPMENT-WORKFLOW.md) and [LEAN-AGENT setup](docs/09-LEAN-AGENT.md).

## Key product rules

1. The sender pays network gas and a small fixed service fee.
2. The service fee is independent of the amount of ETH/tokens distributed.
3. The contract transfers assets directly from the sender to recipients; it does not hold user tokens between transactions.
4. A batch is all-or-nothing. If any recipient transfer fails, the full transaction reverts.
5. The contract's service fee is denominated in the network's native currency (ETH) and exposed exactly in wei. USD values are display estimates only.
6. The v1 frontend never silently splits one user action into multiple transactions.

## Engineering baseline (verified 2026-12-05)

- Solidity compiler: 0.8.39; explicitly target cancun EVM for cross-network compatibility.
- OpenZeppelin Contracts: 5.6.1, the audited npm latest tag at verification time. Do not use the dev tag for production.
- React: 19.x.
- wagmi: 3.7.x.
- viem: 2.58.x.
- Contract development/testing: Foundry; pin exact dependencies and commit lockfiles.

Re-check package releases and chain/token addresses immediately before implementation and deployment.
