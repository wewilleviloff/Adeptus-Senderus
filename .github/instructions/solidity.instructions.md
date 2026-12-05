---
name: MultiSend Solidity Rules
description: Path-scoped rules for Solidity implementation and review.
applyTo: "contracts/**/*.sol"
---

Follow docs/02-SMART-CONTRACT.md and docs/06-SECURITY-AND-OPERATIONS.md.

- Preserve the specified external ABI, custom errors, events, fee versioning and exact msg.value.
- Use the pinned compiler and OpenZeppelin dependency versions from Foundry config/lockfile.
- Use SafeERC20, ReentrancyGuard, Pausable and Ownable2Step as specified.
- Maintain atomic batch behavior. Any recipient/token/treasury failure must revert all effects.
- Use only explicitly allowlisted ERC-20 contracts.
- Permit is EIP-2612 only, exact total amount, msg.sender owner and address(this) spender.
- Do not add custody, generic withdrawal/rescue, proxy upgradeability or unrequested token standards.
- Add success and revert tests for every public state-changing path.
- Never run broadcast, forge create, cast send or real-fund commands.
