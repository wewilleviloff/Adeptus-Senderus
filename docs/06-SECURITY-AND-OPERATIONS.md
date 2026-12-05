# MultiSend v1 — Security and Operations

## 1. Threat model

Assets at risk:
- user ERC-20 balances and native ETH sent in a batch;
- service fee paid to treasury;
- project treasury and reputation;
- correctness of recipient data and transaction display.

Primary threat classes:
- malicious or non-standard token contracts;
- reentrancy via token or native recipient callbacks;
- incorrect fee calculation or stale UI quote;
- malformed recipient/amount arrays;
- wrong network or wrong token contract;
- compromised owner/treasury;
- RPC simulation disagreement or stale data;
- UI parsing/decimal precision errors;
- front-running or replay of EIP-2612 Permit signatures.

## 2. Custody model

MultiSend must never hold user tokens as a balance between transactions.

ERC-20 flow:
user -> MultiSend.transferFrom -> recipient

Native ETH flow:
user msg.value -> recipient calls + treasury fee

All steps happen atomically within the sender's transaction. A revert rolls back all state changes and value transfers.

The contract is not a bridge, escrow, mixer, claim distributor, or custodial wallet.

## 3. Contract security controls

- OpenZeppelin SafeERC20.
- ReentrancyGuard on all public batch entry points.
- Pausable emergency stop.
- Ownable2Step ownership.
- Allowlist for ERC-20 addresses.
- Immutable per-deployment maximum recipients.
- Exact msg.value.
- Fee cap and fee-schedule version protection.
- Zero address, contract self-recipient, and zero-amount checks.
- No arbitrary token withdrawal.
- No upgrade proxy.
- Exact Permit amount and spender.
- Permit try/catch followed by allowance verification.
- Atomic execution with no partial completion.

## 4. Admin key model

Production:
- deployer must not remain the long-term owner;
- ownership must be transferred to a Safe multisig;
- treasury should be a separately controlled Safe multisig or dedicated wallet;
- hardware-backed signers are recommended;
- use the minimum practical signer threshold and documented recovery policy;
- do not store owner/treasury private keys in frontend or repository secrets.

Owner privileges:
- pause/unpause;
- add/remove token allowlist entries;
- change fee tiers;
- propose treasury change.

Owner cannot:
- withdraw arbitrary user tokens;
- move a user's ERC-20s without the user's transaction/allowance;
- upgrade deployed code.

Because owner can change the fee schedule and token allowlist, the UI must surface on-chain changes and the public documentation must disclose these powers.

## 5. Token admission checklist

Before enabling any ERC-20 on a chain:
1. Verify address from the issuer or a trusted canonical registry.
2. Verify chain ID and explorer.
3. Verify bytecode and proxy implementation if applicable.
4. Read symbol() and decimals(); compare with issuer documentation.
5. Confirm ordinary transfer and transferFrom behavior.
6. Confirm no transfer tax or rebasing behavior.
7. Inspect blacklist/pause/freeze controls and decide whether the failure risk is acceptable.
8. Test with small balances on a fork or testnet.
9. Verify Permit support/domain if intended.
10. Add to contract allowlist and frontend registry only after approval.

A token can change behavior through an upgradeable implementation. Re-check token implementations and issuer policy periodically.

## 6. EIP-2612 operational controls

- Keep Permit deadlines short (recommended UI default 10–20 minutes).
- Sign only for exact batch total and MultiSend spender.
- Never log or persist signatures.
- Never ask users to sign a message whose domain/verifying contract is not displayed and verified.
- Handle a permit that has already been submitted without failing when allowance is already sufficient.
- Always preserve the approval fallback.
- EIP-2612 Permit is not a replacement for Safe/SCA-friendly approval flow.

## 7. Frontend/RPC security

- HTTPS only.
- No private keys or seed phrases.
- No recipient data sent to analytics.
- Never render untrusted CSV cells as HTML.
- Validate addresses before contract simulation.
- Pin chain ID, deployment address, token address, and ABI by registry.
- Confirm bytecode exists at deployment address.
- Confirm eth_chainId matches configured chain.
- Use RPC providers with rate limits, uptime alerts, and key restrictions.
- Do not trust price APIs for transaction authorization; on-chain wei fee is authoritative.
- No user data is placed in error-monitoring payloads unless scrubbed.
- Dependency lockfile committed; automate dependency and secret scanning.

## 8. Monitoring

Track:
- contract pause state;
- fee schedule version and values;
- token allowlist events;
- treasury changes;
- BatchExecuted events by network;
- transaction failure rates from frontend telemetry (aggregate only);
- RPC uptime and latency;
- gas estimate vs actual gas;
- service fees received by treasury.

Alerts:
- contract unexpectedly paused;
- treasury or owner changed;
- fee tier changed;
- large failure-rate increase;
- RPC unavailable;
- mismatch between frontend registry and on-chain token allowlist;
- deployment bytecode/config mismatch.

Do not collect full recipient arrays in analytics or monitoring logs.

## 9. Incident procedure

1. Pause affected chain deployment via multisig.
2. Stop enabling new transactions in the frontend for that chain.
3. Preserve deployment/config/transaction evidence without storing private data.
4. Determine whether issue affects contract bytecode, token behavior, RPC, or UI.
5. Publish a clear incident notice and affected chain/token scope.
6. Do not unpause until root cause is understood, a fix/redeployment is verified, and a new independent review is completed where appropriate.

Since contracts are non-upgradeable, a logic fix requires a new deployment and frontend manifest update. Old contract addresses remain immutable; frontend must stop directing users to them.

## 10. Deployment procedure

For each chain:
1. Confirm latest supported network parameters.
2. Verify RPC chain ID.
3. Deploy from a controlled deployer.
4. Verify exact source, compiler version, optimizer settings, EVM target, and constructor args on explorer.
5. Set initial tokens and fee tiers in constructor.
6. Transfer ownership to production Safe using Ownable2Step and complete acceptance.
7. Verify treasury address and perform a fee-receipt smoke test.
8. Test pause/unpause via multisig.
9. Read back all on-chain config and compare with deployment manifest.
10. Publish the deployment address and verification link.
11. Enable network in frontend only after every check passes.

## 11. Compiler and dependency policy

Verified baseline on 2026-12-05:
- Solidity 0.8.39.
- EVM target cancun.
- OpenZeppelin Contracts 5.6.1 (npm audited latest tag at the time of verification).
- Do not use OpenZeppelin's dev release tag in production.
- Pin exact versions and commit lockfiles.
- Review compiler release notes and dependency advisories before deployment. Compiler 0.8.39 includes fixes described in its release announcement; production builds must use the exact reviewed compiler binary.

## 12. Audit gate

No mainnet release before independent review of:
- Solidity implementation;
- fee calculation and value accounting;
- ERC-20 and Permit paths;
- reentrancy and atomicity;
- treasury/owner roles;
- frontend ABI/argument construction;
- deployment and token registry.

OpenZeppelin libraries reduce implementation risk but do not constitute an audit of this application.
