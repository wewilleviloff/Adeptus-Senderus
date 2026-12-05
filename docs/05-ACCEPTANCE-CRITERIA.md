# MultiSend v1 — Acceptance Criteria

All items are release gates unless explicitly marked optional.

## 1. Smart contract acceptance

### 1.1 Constructor and configuration

- [ ] Deployment reverts for zero owner or zero treasury.
- [ ] Deployment reverts for zero max recipients.
- [ ] Deployment reverts if fee arrays are empty, lengths differ, or have more than four tiers.
- [ ] Deployment reverts if bounds are not strictly increasing.
- [ ] Deployment reverts if final bound does not equal immutable max recipients.
- [ ] Deployment reverts if first tier is not up to 10 recipients at zero fee.
- [ ] Deployment reverts if fees decrease in later tiers.
- [ ] Deployment rejects zero-address supported tokens.

### 1.2 Fee behavior

- [ ] getServiceFee(1) and getServiceFee(10) return zero for the default schedule.
- [ ] Each tier boundary returns the correct fee.
- [ ] One recipient above a tier boundary returns the next tier fee.
- [ ] Zero recipients revert.
- [ ] Recipient count above max reverts.
- [ ] Fee quote returns the current schedule version.
- [ ] Updating the schedule increments the version exactly once.
- [ ] Transactions quoting an old version revert with StaleFeeSchedule.
- [ ] A fee above the caller's maxServiceFee reverts.
- [ ] Token batch requires msg.value exactly equal to the service fee.
- [ ] Native batch requires msg.value exactly equal to total distribution plus service fee.
- [ ] Underpayment and overpayment both revert; no overpayment remains in the contract.
- [ ] Zero-fee tier does not invoke a treasury value call.

### 1.3 ERC-20 transfer behavior

- [ ] Supported standard ERC-20 token is distributed to all recipients.
- [ ] Sender is the source of each token transfer (transferFrom(sender, recipient, amount)).
- [ ] Contract does not custody token balances during or after a successful batch.
- [ ] Unsupported token reverts before distribution.
- [ ] Insufficient sender balance reverts the entire batch.
- [ ] Insufficient allowance reverts the entire batch.
- [ ] Array length mismatch reverts.
- [ ] Empty arrays revert.
- [ ] Zero recipient, contract-as-recipient, and zero amount revert with the correct custom error.
- [ ] Duplicate rows behave exactly as specified: each row is transferred; no implicit merge.
- [ ] Any failing transfer reverts earlier transfers in the same batch.
- [ ] Token transfer false-return and no-return fixtures are handled according to SafeERC20.
- [ ] Rebase/tax/callback tokens are not silently treated as supported.

### 1.4 EIP-2612 Permit

- [ ] Valid Permit signature creates allowance for exact batch total and batch completes in one on-chain transaction.
- [ ] Permit owner is always msg.sender.
- [ ] Permit spender is always the MultiSend contract.
- [ ] Permit amount is exact total amount; no unlimited allowance is created.
- [ ] Expired signature plus insufficient allowance reverts.
- [ ] Invalid signature plus insufficient allowance reverts.
- [ ] Permit call failure with already sufficient allowance proceeds successfully.
- [ ] Replayed/front-run signature with allowance already set can proceed successfully.
- [ ] After permit path, the exact required amount is transferred and leftover allowance behavior matches token semantics.
- [ ] A token without EIP-2612 cannot be marked Permit-enabled without passing integration tests.
- [ ] Standard approval route remains available for smart contract wallets.

### 1.5 Native ETH behavior

- [ ] ETH transfers to EOAs succeed.
- [ ] A contract recipient with a payable receive/fallback succeeds.
- [ ] A recipient that reverts causes the complete batch to revert.
- [ ] A recipient that attempts reentrancy cannot invoke a nested batch.
- [ ] Treasury rejection reverts the whole batch.
- [ ] Total ETH distributed equals sum of input amounts.
- [ ] Treasury receives exactly the service fee.
- [ ] No unexpected ETH balance remains after a normal successful call.

### 1.6 Administration and events

- [ ] Non-owner cannot update fee schedule, token allowlist, pause, or propose treasury.
- [ ] Owner can pause; all batch methods fail while paused.
- [ ] Owner can unpause.
- [ ] Ownership transfer requires the new owner to accept.
- [ ] Treasury proposal requires the proposed treasury to accept.
- [ ] Invalid treasury proposal reverts.
- [ ] All required config events emit.
- [ ] BatchExecuted exposes sender, asset, count, total and fee.
- [ ] ServiceFeePaid emits only when fee is non-zero.
- [ ] Batch ID is unique per sender/contract/chain and reproducible from event data or contract nonce semantics.

### 1.7 Gas and robustness

- [ ] Gas benchmarks are recorded for every configured recipient boundary.
- [ ] 100-recipient Ethereum batch completes within the approved production gas budget.
- [ ] 500-recipient L2 batches complete within the approved production gas budget for every enabled asset/method.
- [ ] Fuzz tests cover recipients, amounts, fee boundaries, and array lengths.
- [ ] Invariant tests prove atomicity and exact fee accounting.
- [ ] No compiler warnings or unchecked arithmetic remain without an explicit documented justification.

## 2. Frontend acceptance

### 2.1 Wallets and networks

- [ ] Injected wallet connection works.
- [ ] WalletConnect flow works.
- [ ] Coinbase Wallet flow works.
- [ ] MetaMask and Rabby are detected through supported connector paths.
- [ ] Safe connector is shown only in supported Safe App contexts.
- [ ] Wrong-chain state is visible and blocks sending.
- [ ] Chain switching is requested and actual chain ID is re-checked.
- [ ] Account switch invalidates balances, allowance, simulation, and quote.
- [ ] Chain switch invalidates deployment, balances, allowance, simulation, and quote.
- [ ] Disconnected state does not show an active Send action.

### 2.2 Input parsing

- [ ] CSV with header parses.
- [ ] CSV without header parses.
- [ ] TXT address-only list parses when a uniform amount is supplied.
- [ ] TSV copied from spreadsheet parses.
- [ ] CRLF and LF line endings parse.
- [ ] Blank lines are ignored without losing original row numbers.
- [ ] Header aliases are recognized.
- [ ] Missing values and extra columns produce clear row errors.
- [ ] Invalid addresses are identified by row.
- [ ] Invalid mixed-case checksum is identified.
- [ ] Zero address is rejected.
- [ ] Zero, negative, scientific notation, or over-precision amounts are rejected.
- [ ] Duplicate addresses trigger a warning and explicit keep/merge choice.
- [ ] Merge operation sums using bigint and preserves original-row traceability.
- [ ] More than max recipient rows blocks the transaction; no hidden chunking occurs.
- [ ] Files larger than 2 MiB are rejected.
- [ ] XLSX and JSON are not presented as supported formats.

### 2.3 Amount and balance math

- [ ] Token amounts use token-specific decimals.
- [ ] No token amount is converted through JS floating-point arithmetic.
- [ ] Large values beyond Number.MAX_SAFE_INTEGER remain exact.
- [ ] Total amount is the exact bigint sum.
- [ ] Insufficient ERC-20 balance blocks sending.
- [ ] Insufficient native balance for fee + gas blocks sending where determinable.
- [ ] ERC-20 balance requirement and native gas/fee requirement are shown separately.

### 2.4 Approval and Permit

- [ ] Sufficient allowance means no approval step is shown.
- [ ] Insufficient allowance and no Permit results in exact-amount approve.
- [ ] Approval receipt is awaited before batch simulation.
- [ ] Allowance is re-read after approval.
- [ ] Token requiring zero-reset approval uses the documented safe flow or is excluded.
- [ ] Permit is offered only for explicit token registry entries.
- [ ] Permit signs exact total amount, MultiSend spender, and bounded deadline.
- [ ] Permit signature cancellation returns user to a recoverable state.
- [ ] Permit failure does not silently fall through to a transaction with insufficient allowance.
- [ ] Smart contract wallets can use standard approval route.

### 2.5 Fee, simulation, and review

- [ ] Frontend reads fee from on-chain getServiceFee.
- [ ] Frontend displays exact fee in ETH and current schedule version.
- [ ] USD estimate is marked approximate and includes source/time.
- [ ] Stale USD quote does not replace the exact on-chain fee.
- [ ] Current fee schedule change invalidates old quotes.
- [ ] paused() disables sending and shows a service-paused message.
- [ ] Token allowlist result is checked on-chain.
- [ ] Simulation uses exact arguments and exact msg.value.
- [ ] Gas estimation uses the correct chain's RPC.
- [ ] Simulation failure blocks submission and displays a useful reason.
- [ ] Review distinguishes service fee, gas, distribution asset, and total amount.
- [ ] UI does not claim one transaction when an approval transaction is still required.

### 2.6 Transaction lifecycle

- [ ] User can reject a wallet signature without losing the pasted list.
- [ ] Transaction hash is shown as pending, not success.
- [ ] Receipt status determines confirmed/reverted state.
- [ ] Explorer link uses the selected chain.
- [ ] RPC error does not trigger an automatic duplicate send.
- [ ] Replacement/dropped transaction is handled where detectable.
- [ ] Success report reflects the atomic batch result.
- [ ] CSV export is available after confirmation.
- [ ] No partial success is displayed for reverted atomic batch.

### 2.7 Responsive and privacy

- [ ] Main flow works at 360 px viewport width.
- [ ] Main flow works on current desktop browsers.
- [ ] Keyboard-only interaction is possible.
- [ ] Inputs/buttons have accessible labels and visible focus.
- [ ] Errors are not communicated only by color.
- [ ] CSV/TXT data is parsed locally and not uploaded.
- [ ] Recipient data is not written to analytics or application logs.
- [ ] No secret/private-key input exists anywhere in the app.

## 3. End-to-end acceptance scenarios

### Scenario A: ERC-20 with existing allowance

Given an allowlisted token, enough balance and enough allowance, when the user sends a valid list, then exactly one batch transaction is submitted; recipients receive the nominal amounts; treasury receives the quoted service fee; the receipt is successful.

### Scenario B: ERC-20 without allowance, no Permit

Given an allowlisted token and insufficient allowance, when the user sends a valid list, then the app shows an approval transaction separately, approves exactly the required amount, waits for confirmation, then submits exactly one batch transaction.

### Scenario C: ERC-20 with valid EIP-2612

Given a Permit-enabled token and an EOA wallet, when the user signs the Permit message and batch, then one on-chain batch transaction completes and no separate approve transaction is submitted.

### Scenario D: ETH recipient reverts

Given a valid batch with a contract recipient that rejects ETH, when the user submits, then the transaction reverts and no recipient retains ETH from the batch; treasury receives no fee.

### Scenario E: Stale fee quote

Given the user has loaded a quote and the fee schedule is updated, when the old quote is submitted, then the contract reverts with a stale version error and the app asks the user to refresh and review the new fee.

### Scenario F: Duplicate addresses

Given two rows target the same recipient, when parsed, then the UI highlights the duplicate and requires an explicit keep or merge decision; the app never silently changes amounts.

### Scenario G: Too many rows

Given a list over the connected contract's maximum, when parsed, then the app blocks Send and reports the maximum; no automatic multi-transaction operation occurs.

## 4. Release checklist

- [ ] Contract unit, fuzz, invariant, and integration tests pass.
- [ ] Frontend unit and component tests pass.
- [ ] E2E scenarios A–G pass against test deployments.
- [ ] Gas benchmarks signed off for each network and token.
- [ ] All four production deployments verified on block explorers.
- [ ] Deployment manifest checked against on-chain chain IDs and addresses.
- [ ] USDC addresses checked against Circle's current contract list.
- [ ] Permit support verified per network/token; unsupported entries explicitly disabled.
- [ ] Independent contract review completed and findings resolved.
- [ ] Owner is Safe multisig.
- [ ] Treasury is correct and two-step acceptance completed.
- [ ] Emergency pause tested.
- [ ] Frontend production build deployed with correct environment.
- [ ] Public documentation states service fee, separate network gas, atomicity, token support, and admin controls.
- [ ] Mainnet smoke test completed with low-value transfers before public announcement.
