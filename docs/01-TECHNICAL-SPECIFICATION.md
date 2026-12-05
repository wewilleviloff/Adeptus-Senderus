# MultiSend v1 — Product and System Specification

- Status: implementation-ready specification
- Version: 1.0
- Date: 2026-12-05
- Product: Adeptus Senderus / MultiSend
- Platforms: EVM web application only

## 1. Product objective

Build the simplest possible interface for distributing one asset to multiple EVM addresses in one atomic on-chain transaction.

The core promise is:

> Send one token to many wallets in one batch. Pay network gas plus a small, transparent fixed service fee. No percentage of the amount distributed.

The product competes on four points:
- a minimal and understandable workflow;
- an explicit total distribution and fee preview before wallet confirmation;
- predictable fixed pricing that does not scale with the monetary value being distributed;
- support for Ethereum L1 and low-fee EVM L2 networks.

The application is non-custodial. It must never request a seed phrase, private key, or deposit to an application-controlled wallet.

## 2. Goals

### 2.1 v1 goals

- Support ETH distribution and standard ERC-20 distribution.
- Support one token per batch.
- Support 1–100 recipients on Ethereum Mainnet.
- Support 1–500 recipients on Base, Arbitrum One, and OP Mainnet.
- Use one atomic contract call per batch.
- Support CSV, TXT, TSV, clipboard paste, and a uniform amount for address-only lists.
- Validate all rows locally before enabling Send.
- Display exact on-chain service fee, estimated network gas, total amount, and approval requirements.
- Support ERC-20 approve and optional EIP-2612 Permit for tokens explicitly configured as compatible.
- Provide clear transaction status, explorer link, and downloadable result CSV.
- Allow the application to be hosted as a static frontend; only optional infrastructure such as RPC and fiat price adapters may require server-side configuration.

### 2.2 Success criteria

A new user should be able to connect a wallet, choose a chain and token, paste recipients, understand the complete cost, and submit a batch without reading technical documentation.

The UI must not claim that a batch is always cheaper. It must show measured/estimated costs with a clear methodology and avoid unsupported percentage-savings claims.

## 3. Non-goals for v1

Explicitly excluded:
- Telegram bot and Telegram Mini App.
- TON, Solana, Tron, Bitcoin, or non-EVM networks.
- NFT / ERC-721 / ERC-1155 distribution.
- Multiple different ERC-20 tokens in one batch.
- Merkle airdrop / claim distribution.
- Payroll, vesting, DAO treasury dashboard, recurring payments.
- User accounts, profiles, subscription plans, internal balances, or custody.
- Backend custody or transaction relaying.
- Automatic splitting of a single pasted list into multiple on-chain transactions.
- Permit2.
- Arbitrary unreviewed fee-on-transfer, rebasing, callback-heavy, or otherwise non-standard tokens.
- ENS resolution in the first release.

## 4. User journeys

### 4.1 ERC-20 batch

1. User opens the website.
2. User connects a supported EVM wallet.
3. User selects one supported network.
4. User selects an allowlisted token.
5. User pastes recipient rows or uploads a supported file.
6. The app parses and validates addresses and amounts locally.
7. The app displays recipient count, total amount, duplicate warnings, row errors, token balance and allowance.
8. The app reads the contract fee schedule and exact service fee in wei.
9. The app simulates the batch transaction and estimates gas.
10. If allowance is insufficient:
    - use EIP-2612 Permit when the token is explicitly configured and the connected account can sign the required typed data; otherwise
    - request an exact-amount approval transaction.
11. User reviews all costs and signs the batch transaction.
12. The app waits for the receipt, confirms success/failure, shows the explorer link, and offers a CSV report.

### 4.2 Native ETH batch

1. User connects a wallet and selects a supported network.
2. User pastes one address per line and sets a common amount, or pastes address/amount pairs.
3. The app validates the list and calculates the total.
4. The app reads the service fee and simulates batchSendNative.
5. The app shows total ETH distribution, service fee, and gas estimate.
6. User signs one transaction.
7. The app displays the final receipt and report.

### 4.3 Unsupported or invalid input

The user must remain in the editing state. The app reports the exact line/row and reason. No wallet transaction may be sent while blocking validation errors exist.

## 5. System architecture

### 5.1 Components

**React web app**
- Input editor and file import.
- Local parser and validator.
- Network/token registry.
- Wallet connection and chain switching.
- Contract reads, simulation, gas estimate, and transaction submission.
- Transaction receipt and CSV export.

**Smart contract**
- One non-upgradeable MultiSend deployment per supported chain.
- Validates batch shape, recipient count, token allowlist, fee quote, and exact msg.value.
- Transfers assets from the sender to recipients.
- Sends the service fee directly to the configured treasury in the same transaction.
- Emits batch and fee events.

**Optional infrastructure**
- RPC endpoints (configured per chain).
- Optional USD price provider for display estimates only.
- Optional static metadata and deployment manifest.
- No backend is required to parse recipient files or execute the core batch flow.

### 5.2 Data flow

Recipient data stays in the browser. The app sends the recipient list to the wallet/RPC only as part of contract simulation and the signed transaction. It must not upload recipient data to an application server by default.

### 5.3 Deployment model

Deploy the same contract source independently to each target chain. Every deployment has its own:
- chain ID;
- contract address;
- treasury address;
- maximum recipients;
- fee tiers denominated in that chain's native currency;
- allowlisted token registry.

There is no cross-chain transaction. A user must switch to the target network and submit a transaction on that network.

## 6. Network and batch limits

| Network | Chain ID | Type | Max recipients per transaction |
|---|---:|---|---:|
| Ethereum Mainnet | 1 | L1 | 100 |
| Base Mainnet | 8453 | L2 | 500 |
| Arbitrum One | 42161 | L2 | 500 |
| OP Mainnet | 10 | L2 | 500 |

The limits are initial product caps, not claims about maximum network capacity. Final production limits must be confirmed with gas tests against the deployed bytecode and supported token implementations.

The frontend must block lists above the deployment's on-chain maxRecipients(). v1 does not split or submit multiple batches automatically.

## 7. Asset rules

- Native asset: ETH on all four v1 networks.
- Token standard: allowlisted ERC-20 only.
- Initial intended token: Circle-issued native USDC on each network.
- Bridged assets such as USDC.e are distinct token contracts and must never be labelled as native USDC.
- Token decimals must be read from chain or validated registry metadata. Never assume all ERC-20s use 18 decimals.
- Amounts must be converted using exact integer arithmetic (parseUnits/formatUnits), never JavaScript floating-point arithmetic.
- Tokens with transfer taxes, rebasing, callbacks, unusual return behavior, blacklists, or non-standard approvals are excluded unless separately reviewed and explicitly tested.

## 8. Transaction and fee model

### 8.1 User pays

For ERC-20:
- distribution token amount is pulled directly from msg.sender through transferFrom;
- msg.value is exactly the current service fee in native ETH;
- network gas is paid by the sender's wallet.

For native ETH:
- msg.value is exactly sum(amounts) + serviceFee;
- network gas is paid by the sender's wallet.

### 8.2 Service fee

- Fixed per batch tier, independent of token/ETH distribution value.
- Free service-fee tier for up to 10 recipients.
- Ethereum Mainnet targets: $0.49 for 11–50 recipients; $0.79 for 51–100.
- L2 targets: $0.19 for 11–100; $0.39 for 101–300; $0.59 for 301–500.
- Exact charged value is set in wei on each deployment. USD is only a target/display reference.
- The contract exposes the live fee quote and feeScheduleVersion.
- The user passes the quoted fee as maxServiceFee and the quote version to protect against stale UI quotes.
- The contract never computes a USD price and does not depend on an on-chain price oracle in v1.

### 8.3 Allowance / Permit

- Existing sufficient allowance: one batch transaction.
- No allowance and token without compatible Permit: one approval transaction plus one batch transaction.
- Compatible EIP-2612 token + supported signing wallet: one off-chain typed-data signature plus one batch transaction.
- Smart contract wallets that cannot sign a standard EIP-2612 permit must use the standard approval path.
- Permit2 is excluded from v1.

## 9. Reliability and error handling

- Entire batch is atomic: any transfer failure reverts all transfers and fee payment.
- No partial-success semantics.
- No silent retries of transaction submission.
- RPC failures are shown as retryable read/simulation errors.
- Rejected wallet signatures return the UI to a recoverable state.
- A replaced or dropped transaction must be reflected as pending/replaced/dropped where detectable.
- Receipt status 0 is a failed batch; the app must never display success based only on a transaction hash.

## 10. Product and UX requirements

- Single primary workflow, no dashboard-first experience.
- Keep network, token, recipient input, and review in one page or short step flow.
- No sign-in or user account.
- Show errors inline with row numbers.
- Show total token amount and service fee separately.
- Show network fee estimate separately from service fee.
- Show whether the user needs approve, Permit signature, or no approval.
- Never show one signature when the flow requires a separate approval transaction or Permit typed-data signature. Distinguish wallet signatures from on-chain transactions.
- Warn users that a wrong but syntactically valid address cannot be recovered by the application.

## 11. Release constraints

Mainnet release is blocked until:
- unit, property/fuzz, and integration tests pass;
- gas limits are verified for each chain;
- source code is verified on each block explorer;
- exact token addresses and Permit behavior are verified;
- an independent contract security review is completed;
- emergency pause and treasury ownership are configured to a controlled multisig;
- deployment manifest contains final chain IDs and contract addresses.

See acceptance criteria and security operations documents.
