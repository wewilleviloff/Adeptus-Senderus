# MultiSend v1 — Architecture Decision Records

## ADR-001: EVM-only v1

**Decision:** Support Ethereum Mainnet, Base, Arbitrum One, and OP Mainnet.

**Rationale:** One Solidity codebase and a consistent wagmi/viem integration serve the initial product with limited implementation scope.

**Consequences:** Solana, Tron, TON, and other networks require separate product/contract work and are not part of v1.

## ADR-002: One atomic batch per transaction

**Decision:** A batch is executed in one transaction and is all-or-nothing.

**Rationale:** Predictable behavior and simple failure semantics. Users can inspect one transaction and one receipt.

**Consequences:** The v1 cap is 100 recipients on Ethereum and 500 on each L2. The UI rejects larger lists instead of silently splitting them. Any future chunking feature must explicitly disclose multiple transactions, cumulative fees, and partial completion across chunks.

## ADR-003: No token custody

**Decision:** ERC-20 tokens are transferred directly from msg.sender to each recipient through safeTransferFrom. ETH is paid to recipients during the same call.

**Rationale:** Minimize custody and avoid an escrow/recovery surface.

**Consequences:** ERC-20 requires allowance or Permit. No user withdrawal or claim feature exists. A failed transfer reverts the entire batch.

## ADR-004: Native-currency service fee

**Decision:** Service fee is paid in the chain's native asset (ETH on all v1 networks), using msg.value.

**Rationale:** Avoid a second token approval for service fees, including when the distribution token is different from USDC.

**Consequences:** The contract stores native amounts in wei. USD is indicative only. Price movement is handled operationally through fee schedule updates, not through an on-chain oracle.

## ADR-005: Fixed fee tiers, no percentage fee

**Decision:** The service fee depends only on chain deployment and recipient-count tier, never on the monetary value distributed.

**Rationale:** Core product promise is transparent pricing.

**Consequences:** Fee changes are on-chain owner actions with versioning and events. The frontend reads fees from the contract rather than hard-coding them.

## ADR-006: EIP-2612 supported; Permit2 deferred

**Decision:** v1 supports the standard approval flow and optionally EIP-2612 for explicitly verified tokens. Permit2 is deferred.

**Rationale:** EIP-2612 is a native token-level permit path with a relatively small contract interface. Permit2 introduces another contract/domain/signature flow and broader integration requirements.

**Consequences:** Some tokens/wallets still need an approval transaction. Smart contract wallets use approval fallback. Permit support must be enabled per token/chain only after integration tests.

## ADR-007: ERC-20 allowlist

**Decision:** Only allowlisted ERC-20 tokens are accepted.

**Rationale:** Generic ERC-20 compatibility does not guarantee safe or predictable economic behavior. Fee-on-transfer, rebasing, callback, or mutable tokens can make advertised amounts misleading.

**Consequences:** The product starts with Circle-issued native USDC after address and behavior verification. Token additions require review and contract allowlisting.

## ADR-008: Non-upgradeable contracts

**Decision:** Deploy standalone non-proxy contracts.

**Rationale:** Small, focused contract with limited configuration; immutable code is easier to reason about and reduces proxy admin risk.

**Consequences:** Fixes require a new deployment and frontend manifest update. Emergency pause is still available.

## ADR-009: No backend in the critical path

**Decision:** Parsing, validation, fee reads, simulation, and wallet writes happen in the browser.

**Rationale:** Reduce infrastructure cost and avoid receiving users' recipient files.

**Consequences:** RPC endpoints are configured client-side or through a provider. Optional USD price and analytics infrastructure must not control contract authorization.

## ADR-010: No automatic multi-batch splitting

**Decision:** v1 supports only one on-chain transaction per submitted list.

**Rationale:** Preserve the product's core promise and avoid hidden multiple wallet confirmations, partial completion, and multiplied service fees.

**Consequences:** Lists over maxRecipients() are rejected with a clear explanation. A future explicit split-into-batches workflow is a separate feature.

## ADR-011: Web only; Telegram deferred

**Decision:** No Telegram bot or Mini App in v1.

**Rationale:** Focus engineering and security review on the actual mass-transfer flow. Telegram crypto UX also has platform-specific wallet/network requirements that deserve separate design.

**Consequences:** The web app is the only supported client for the initial release.
