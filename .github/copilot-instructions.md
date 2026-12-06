# Adeptus Senderus — Copilot Instructions

Read the relevant source documents before editing code:
- docs/01-TECHNICAL-SPECIFICATION.md
- docs/02-SMART-CONTRACT.md
- docs/03-FEES-AND-NETWORKS.md
- docs/04-FRONTEND.md
- docs/05-ACCEPTANCE-CRITERIA.md
- docs/06-SECURITY-AND-OPERATIONS.md
- docs/07-DECISIONS.md
- docs/08-AGENTIC-DEVELOPMENT-WORKFLOW.md
- docs/09-LEAN-AGENT.md when changing agent behavior, skills, or hooks

## Lean execution policy

Follow the repository-root AGENTS.md throughout every task phase and for every delegated subagent. It is always-on guidance: do not ask the user to invoke LEAN-AGENT, do not load all Lean skills at startup, and do not create a plan for trivial work. Selectively load a Lean skill only when its description matches the task. Prefer existing solutions and the smallest complete diff; avoid repeated tool calls, unrelated refactors, speculative work, and unnecessary reporting. Verify in proportion to risk, preserve all security and acceptance checks, report evidence accurately, and stop when done.

## Product invariants
- MultiSend v1 is EVM-only: Ethereum, Base, Arbitrum One, OP Mainnet.
- One batch contains one asset and is atomic. No silent splitting.
- Native ETH or explicitly allowlisted ERC-20 only.
- The fee is fixed by chain and recipient-count tier, not by transfer value.
- The contract's exact fee in wei is authoritative; USD is indicative.
- ERC-20 funds move directly from sender to recipients. No user-token custody.
- A failed transfer reverts the full batch and fee.
- No Telegram, TON, Merkle claim, NFT, Permit2, subscription, or account system in v1.

## Security rules
- Never request or expose seed phrases, private keys, raw wallet files, mnemonics, or secret RPC keys.
- Never run mainnet deployment, broadcast, cast send, treasury change, or real token transfer commands.
- Do not add generic withdraw/rescue functions, upgradeability, or privileged user-fund movement.
- EIP-2612 support must be explicit per token and chain after integration tests.
- Use exact integer arithmetic. Never use JavaScript floating point for token amounts.
- Do not trust token symbols. Use a curated registry and on-chain allowlist.
- Do not claim a transaction succeeded until its receipt status is successful.

## Solidity rules
- Follow docs/02 and docs/06.
- Use SafeERC20, ReentrancyGuard, Pausable, Ownable2Step as specified.
- Preserve ABI, custom errors, events, fee quote versioning, and exact msg.value behavior.
- Test atomic rollback, malicious callbacks, allowance, Permit, and fee boundaries.
- Keep deployed contracts non-upgradeable.

## Frontend rules
- React 19 + TypeScript strict, wagmi + viem.
- Parse CSV/TXT/TSV locally. Do not upload recipient lists.
- Use bigint, parseUnits and formatUnits.
- Invalidate all dependent reads/simulations when account, chain, input, token, allowance, fee version, or deployment changes.
- Display distribution amount, service fee, native gas, approval requirement and transaction count separately.
- Keep the UI single-purpose, minimal, responsive and accessible.

## Engineering workflow
- Inspect before editing; make small changes.
- Add tests with every behavior change.
- Run focused tests, then the full relevant suite.
- Report exact commands and results. Never claim unrun checks passed.
- Do not modify unrelated files or invent deployment addresses.
- Stop and report specification conflicts rather than silently choosing behavior.
