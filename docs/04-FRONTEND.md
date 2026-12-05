# MultiSend v1 — React Frontend Specification

## 1. Stack

Required:
- React 19.x.
- TypeScript with strict: true.
- Vite (static SPA build).
- wagmi 3.7.x.
- viem 2.58.x.
- TanStack Query compatible with the pinned wagmi version.
- Tailwind CSS.
- shadcn/ui components where useful; keep the component surface small.
- React Hook Form is optional; do not add it if controlled state is sufficient.

Pin exact package versions in the lockfile at implementation time. The versions above are the baseline verified on 2026-12-05, not permission to use floating dependencies without a lockfile.

## 2. UX principles

- One primary task: send one asset to many addresses.
- One main page; do not build a trading-style dashboard.
- No account, login, subscription, profile, or internal balance.
- Keep the UI calm, modern, responsive, and uncluttered.
- Show only the controls needed for the current asset type.
- Show errors where they occur and explain how to fix them.
- Do not hide additional transactions such as ERC-20 approval.
- Do not describe a Permit signature as an on-chain transaction.
- Do not display unsupported savings percentages.

## 3. Main page layout

Required visual order:

1. Header: brand, network selector, wallet button.
2. Asset selector: ETH or an allowlisted ERC-20.
3. Recipient editor: paste area, file upload, optional uniform amount.
4. Validation summary: total rows, valid rows, errors, duplicate warnings.
5. Preview: first few rows, total amount, token/network metadata.
6. Cost review: distribution total, service fee, estimated network gas, approval requirements.
7. Primary action: Review / Send.
8. Transaction status and receipt after submission.

On mobile, controls stack vertically. The editor must remain usable on small widths without requiring horizontal scrolling for the entire page.

## 4. Wallet connection

Use wagmi connectors:
- injected for browser-injected wallets (MetaMask, Rabby and compatible providers);
- walletConnect for mobile and QR-based wallets;
- coinbaseWallet for Coinbase Wallet / Base ecosystem users;
- safe connector where supported by the connected Safe App context.

Do not promise that every wallet implements every connector feature. Detect actual connector availability and display only usable choices.

### 4.1 Wallet states

- disconnected;
- connecting;
- connected;
- wrong network;
- wallet unavailable;
- connection error.

Show abbreviated wallet address and the selected network. Never request a private key or seed phrase.

### 4.2 Network switching

- If the user selects a supported chain different from the wallet chain, request a wallet chain switch using wagmi.
- If the wallet cannot switch automatically, show the correct network name and a manual instruction.
- Re-check chain ID after switch.
- Invalidate contract reads, fee quote, allowance, balance, and simulation on account/chain change.
- Never submit against a stale chain or deployment address.

## 5. Input formats

Support only:

### 5.1 CSV with header

~~~csv
address,amount
0x1111111111111111111111111111111111111111,100
0x2222222222222222222222222222222222222222,250.5
~~~

Accepted header aliases:
- address: address, recipient, wallet;
- amount: amount.

### 5.2 CSV without header

~~~csv
0x1111111111111111111111111111111111111111,100
0x2222222222222222222222222222222222222222,250.5
~~~

### 5.3 TSV / spreadsheet paste

~~~text
0x1111111111111111111111111111111111111111    100
0x2222222222222222222222222222222222222222    250.5
~~~

### 5.4 Address-only list

~~~text
0x1111111111111111111111111111111111111111
0x2222222222222222222222222222222222222222
~~~

For address-only input, show one required Amount per recipient field. The user must explicitly choose it; do not invent a default.

### 5.5 File upload

- .csv and .txt only.
- Maximum file size: 2 MiB.
- Maximum rows: the selected chain's current maxRecipients().
- Parse entirely in the browser.
- Do not upload the file or recipient list to a server.

XLSX, JSON, ENS, and arbitrary custom separators are out of scope for v1.

## 6. Parsing and numeric correctness

- Use an RFC 4180-compatible CSV parser.
- Support CRLF and LF line endings.
- Ignore blank lines but preserve original row numbers for error reporting.
- Trim surrounding whitespace from cells.
- Detect common column headers.
- Reject rows with missing address or amount.
- Reject malformed decimal strings, scientific notation, negative values, zero values, and values with more fractional digits than the token supports.
- Treat dot as decimal separator. Do not guess locale-specific decimal commas.
- Convert human token amounts with viem parseUnits(amount, tokenDecimals).
- Never use parseFloat, Number, or floating-point arithmetic for token amounts or totals.
- Sum amounts as bigint.
- Use formatUnits for display.

## 7. Address validation and duplicate handling

- Validate EVM address syntax using viem.
- Validate mixed-case checksum when mixed-case is supplied.
- Reject zero address.
- Reject the deployed MultiSend contract address as a recipient.
- Do not reject the connected sender address, but show a self-transfer warning.
- Detect duplicate normalized addresses case-insensitively.
- Never silently merge duplicates.
- Provide explicit choices:
  - keep duplicate rows as separate transfers; or
  - merge duplicate rows by summing amounts.
- When merging, recalculate totals using bigint and preserve a mapping to original source rows for reporting.
- Display row-level errors and warnings.

## 8. Network and token registry

The app must use a typed static registry backed by verified contract addresses and a per-chain deployment manifest.

Each token entry includes:
- chain ID;
- address;
- symbol;
- display name;
- decimals;
- logo URI (optional);
- issuer/reference URL;
- whether token is enabled;
- permit configuration: none or EIP-2612 with verified domain name/version.

The on-chain allowlist remains authoritative. If the registry says enabled but isTokenSupported(token) returns false, block the transfer and show a configuration error.

Never trust a symbol or token name returned by an arbitrary token address. v1 should show only the curated, allowlisted token list.

## 9. Balance and allowance

For ERC-20:
- read balanceOf(account);
- read allowance(account, multiSendAddress);
- compare both with total amount in base units;
- block submission if balance is insufficient;
- determine whether current allowance is sufficient.

Approval:
- approve exactly the required total amount, not uint256.max;
- if the supported token requires resetting a non-zero allowance to zero, perform the zero-approval step first and explain that this adds a transaction;
- wait for approval receipt and re-read allowance before batch simulation;
- do not assume an approval transaction succeeded merely because a hash exists.

Permit:
- only show Permit path for a token configured and integration-tested for EIP-2612;
- build the correct token EIP-712 domain and Permit typed data;
- sign exact total amount, spender MultiSend address, and a short configurable deadline;
- pass signature values to batchSendTokenWithPermit;
- on signing failure or unsupported contract wallet, offer the normal approval path;
- never show Permit2 in v1.

## 10. Fee quote and cost review

Read from the connected chain's MultiSend contract:
- getServiceFee(recipientCount);
- maxRecipients();
- isTokenSupported(token);
- paused().

The quote panel must display:
- recipient count;
- token and network;
- total distribution amount;
- exact service fee in ETH;
- approximate USD value of the service fee (with price source/time, if available);
- estimated network gas fee in ETH and approximate USD;
- number of on-chain transactions still required (1 or 2);
- whether an EIP-2612 typed-data signature will be requested;
- total cost excluding the distributed asset.

For ETH distribution, also display total native ETH required:
totalDistribution + serviceFee + estimatedGas.
For ERC-20, display required token balance separately from native ETH required for service fee and gas.

The app must not add service fee to the token distribution total. These are different assets/amounts.

### 10.1 USD price display

- Contract fee in wei is authoritative.
- USD is an estimate only.
- Display price provider and last-updated timestamp in details.
- If quote is unavailable/stale, show native fee only.
- No on-chain oracle is used by v1.
- The user must be able to confirm the exact native fee independent of the fiat display.

### 10.2 Gas estimate and comparison

- Run contract simulation before enabling the final Send action.
- Estimate gas for the exact target method, arguments, and msg.value.
- Use the connected chain's fee model; do not apply a single hard-coded gas formula to all networks.
- Show estimated gas and a small safety buffer as an estimate, not a guarantee.
- Refresh simulation if recipients, amounts, token, chain, account, allowance, fee quote, or deployment changes.
- If showing separate-transfer comparison, label it clearly as approximate and document the method. Do not advertise fixed savings percentages without measured benchmarks for that chain and token.
- If estimate/simulation cannot be completed, disable submission and provide a retry action.

## 11. Simulation and transaction submission

For every on-chain write:
1. Build exact args from the validated recipient rows.
2. Read current service fee and schedule version.
3. Build exact native value.
4. Call viem simulateContract with account, chain, address, ABI, function, args, and value.
5. Estimate gas for the same call.
6. Present the review state.
7. When user presses Send, re-check account/chain and re-read fee version if the quote may be stale.
8. Submit via wagmi/viem writeContract using the simulated request where possible.
9. Wait for transaction receipt.
10. Treat receipt status success as completion; receipt status reverted as failure.

A hash is not success. A simulation is not a transaction.

### 11.1 ERC-20 transaction branching

- Allowance sufficient: simulate and send one batch transaction.
- Allowance insufficient, Permit configured and supported: request typed-data signature, then simulate and submit Permit batch.
- Allowance insufficient, no Permit: submit exact approval transaction, wait for confirmation, re-read allowance, simulate and submit batch.
- Do not promise one on-chain transaction in the approval path.

### 11.2 Transaction state machine

Required states:
- editing
- validating
- ready
- awaiting_approval_signature
- approval_pending
- awaiting_permit_signature
- awaiting_batch_signature
- batch_pending
- confirmed
- reverted
- rejected_by_user
- rpc_error
- replaced_or_dropped

Every state must have clear user-facing copy and a safe way to return to editing or retry reads. Do not automatically resubmit a transaction.

## 12. Receipt and export

After success, display:
- transaction hash;
- explorer link for the connected chain;
- batch ID from BatchExecuted;
- recipient count;
- total distribution amount;
- service fee;
- final status.

Provide a downloadable CSV containing:
- original row number;
- recipient;
- requested amount;
- token/network;
- batch transaction hash;
- result status (all rows share the atomic batch result);
- timestamp if available from receipt block.

Because execution is atomic, a successful batch marks all rows as transferred; a reverted batch marks all rows as failed. Do not infer per-recipient delivery from a failed atomic transaction.

## 13. Error messages

Map contract/RPC errors to plain language:
- ZeroRecipients: "Add at least one recipient."
- TooManyRecipients: "This network supports up to N recipients in one batch."
- LengthMismatch: "Each address must have exactly one amount."
- ZeroRecipient: "Row N contains an invalid zero address."
- SelfRecipient: "A recipient cannot be the MultiSend contract."
- ZeroAmount: "Row N must have an amount greater than zero."
- UnsupportedToken: "This token is not enabled on this network."
- IncorrectMsgValue: "The fee quote changed. Refresh the cost estimate."
- FeeCapExceeded: "The service fee changed. Review the new amount before sending."
- StaleFeeSchedule: "The fee schedule was updated. Refresh the quote."
- InsufficientAllowance: "Token approval is insufficient. Approve the exact amount or use Permit."
- NativeTransferFailed: "At least one recipient rejected ETH. No transfers were completed."
- FeeTransferFailed: "The fee transfer failed. The batch was reverted; no transfers were completed."
- paused(): "MultiSend is temporarily paused on this network."

Errors from wallets/RPC must also distinguish user rejection, insufficient native gas balance, network mismatch, timeout, and node unavailability.

## 14. Accessibility and responsive requirements

- All controls must have accessible labels.
- Validation cannot rely on color alone.
- Keyboard navigation and visible focus states are required.
- Status announcements should be screen-reader accessible.
- Minimum target size suitable for touch.
- Responsive at 360 px viewport width and desktop widths.
- Avoid dense tables on mobile; show recipient rows as compact cards.

## 15. Privacy

- Parse files locally.
- Do not collect recipient lists in analytics or logs.
- Do not send CSV/TXT content to a backend.
- Do not persist recipients after the user clears or leaves the page unless the user explicitly opts into local draft persistence.
- Do not include wallet private keys or raw signatures in logs.
- Analytics may record aggregate counts and chain/fee tier only, with privacy notice and consent as applicable.
