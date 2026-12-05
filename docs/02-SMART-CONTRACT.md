# MultiSend v1 — Smart Contract Specification

## 1. Contract summary

Contract name: MultiSend  
Solidity: 0.8.39  
OpenZeppelin: @openzeppelin/contracts@5.6.1  
EVM target: cancun  
Deployment: non-upgradeable, one deployment per supported chain.

The contract is a transfer router: it does not keep user tokens or hold balances between calls. A successful call distributes the entire requested amount and forwards the service fee in the same transaction.

## 2. Required OpenZeppelin modules

Use pinned imports from OpenZeppelin Contracts 5.6.1:

- SafeERC20 for ERC-20 transferFrom.
- IERC20 for standard token reads.
- IERC20Permit for EIP-2612.
- ReentrancyGuard for all public distribution entry points.
- Pausable for emergency stop.
- Ownable2Step for controlled administration.

Do not use an upgradeable proxy in v1. Do not use transient-storage ReentrancyGuardTransient in v1; keep the deployed bytecode portable across all target chains.

## 3. Exact public interface

The following is the required external ABI. Implementations may add internal helpers but must not change these public signatures without a versioned specification update.

~~~solidity
interface IMultiSend {
    function batchSendToken(
        address token,
        address[] calldata recipients,
        uint256[] calldata amounts,
        uint256 maxServiceFee,
        uint64 expectedFeeScheduleVersion
    ) external payable returns (bytes32 batchId);

    function batchSendTokenWithPermit(
        address token,
        address[] calldata recipients,
        uint256[] calldata amounts,
        uint256 maxServiceFee,
        uint64 expectedFeeScheduleVersion,
        uint256 permitDeadline,
        uint8 v,
        bytes32 r,
        bytes32 s
    ) external payable returns (bytes32 batchId);

    function batchSendNative(
        address[] calldata recipients,
        uint256[] calldata amounts,
        uint256 maxServiceFee,
        uint64 expectedFeeScheduleVersion
    ) external payable returns (bytes32 batchId);

    function getServiceFee(
        uint256 recipientCount
    ) external view returns (uint256 feeWei, uint64 scheduleVersion);

    function getFeeTiers()
        external
        view
        returns (uint16[] memory upperBounds, uint128[] memory feesWei);

    function maxRecipients() external view returns (uint16);
    function feeScheduleVersion() external view returns (uint64);
    function treasury() external view returns (address);
    function pendingTreasury() external view returns (address);
    function isTokenSupported(address token) external view returns (bool);
    function paused() external view returns (bool);

    function setTokenSupported(address token, bool supported) external;
    function setFeeSchedule(
        uint16[] calldata upperBounds,
        uint128[] calldata feesWei
    ) external;
    function proposeTreasury(address newTreasury) external;
    function acceptTreasury() external;
    function pauseTransfers() external;
    function unpauseTransfers() external;
}
~~~

The production ABI must also expose the inherited ownership interface:
- owner();
- transferOwnership(address);
- acceptOwnership();
- pendingOwner().

## 4. Constructor and immutable configuration

Required constructor inputs:

~~~solidity
constructor(
    address initialOwner,
    address initialTreasury,
    uint16 maxRecipients_,
    address[] memory initialSupportedTokens,
    uint16[] memory tierUpperBounds,
    uint128[] memory tierFeesWei
)
~~~

Constructor requirements:
- initialOwner and initialTreasury must not be zero.
- maxRecipients_ must be greater than zero and no greater than 500.
- The deployment configuration must set Ethereum Mainnet maxRecipients to 100 and each L2 maxRecipients to 500.
- At least one initial supported token is required for a token-enabled deployment; zero address is forbidden.
- Fee tier arrays must have equal non-zero lengths and no more than four entries.
- tierUpperBounds must be strictly increasing.
- The last upper bound must equal maxRecipients_.
- The first fee tier must represent the free tier (upper bound 10, fee 0).
- Fee values must be non-decreasing by tier.
- Constructor initializes feeScheduleVersion = 1.

maxRecipients is immutable. A new deployment is required to change the hard batch limit.

## 5. Fee schedule semantics

The contract stores a list of upper bounds and native-token fee amounts.

Example L2 configuration:
- upperBounds = [10, 100, 300, 500]
- feesWei = [0, feeFor019Usd, feeFor039Usd, feeFor059Usd]

Example Ethereum configuration:
- upperBounds = [10, 50, 100]
- feesWei = [0, feeFor049Usd, feeFor079Usd]

The actual values are wei amounts calculated by operations before calling setFeeSchedule; they are not literal USD or decimal ETH strings.

For count n, getServiceFee(n) returns the fee for the first tier whose upper bound is greater than or equal to n.

- n == 0: revert ZeroRecipients().
- n > maxRecipients: revert TooManyRecipients(n, maxRecipients).
- Otherwise return the quoted fee and current feeScheduleVersion.

### 5.1 Quote freshness

Every fee schedule update increments feeScheduleVersion.

The frontend reads both feeWei and scheduleVersion, then passes both:
- maxServiceFee = feeWei;
- expectedFeeScheduleVersion = scheduleVersion.

The transaction must revert if:
- the supplied version differs from the current version; or
- the live fee exceeds maxServiceFee.

This prevents a stale UI quote from silently charging a higher fee.

The contract also requires exact msg.value. It does not retain or refund overpayments.

### 5.2 Fee update validation

setFeeSchedule is owner-only and must:
- require arrays of equal length;
- require 1–4 tiers;
- require strictly increasing upper bounds;
- require last upper bound equals immutable maxRecipients;
- require first upper bound is 10 and first fee is zero;
- require fees to be non-decreasing;
- increment feeScheduleVersion exactly once;
- emit FeeScheduleUpdated.

A schedule update is immediately active after it is mined. The frontend must invalidate cached quotes on observing a new version.

## 6. ERC-20 transfer behavior

For batchSendToken:

1. Require contract not paused.
2. Require token is allowlisted.
3. Validate recipients and amounts.
4. Calculate totalAmount using checked Solidity arithmetic.
5. Resolve fee and validate quote version/cap.
6. Require msg.value == feeWei.
7. Require IERC20(token).allowance(msg.sender, address(this)) >= totalAmount.
8. Execute SafeERC20.safeTransferFrom(token, msg.sender, recipients[i], amounts[i]) for each row.
9. Transfer exact fee to treasury if fee is non-zero.
10. Emit batch and fee events.
11. Return batchId.

The contract must not transfer tokens to itself as an intermediate custody step.

The contract does not trust token decimals, symbol, name, or metadata. All amounts arrive as raw integer base units.

### 6.1 Allowlist

Only explicitly supported token contracts can be used.

Owner-only setTokenSupported(token, supported):
- rejects zero address;
- updates mapping;
- emits TokenSupportUpdated(token, supported).

Token support must not be enabled solely because a token reports a familiar symbol. The operator must verify its chain, address, implementation, transfer semantics, and Permit behavior.

### 6.2 Token behavior excluded from v1

Do not enable tokens unless tests confirm normal ERC-20 semantics. Explicitly excluded by default:
- fee-on-transfer / taxed tokens;
- rebasing tokens;
- tokens with transfer hooks/callbacks or ERC-777-like behavior;
- tokens with unusual return semantics not safely handled by SafeERC20;
- tokens that can block transfers through mutable blacklist/allowlist controls unless the product accepts that failure mode;
- proxy upgrades or mutable token behavior that has not been reviewed.

The app and docs must not promise that a nominal transfer amount always equals the recipient's actual balance delta for arbitrary token contracts.

## 7. EIP-2612 Permit behavior

batchSendTokenWithPermit is an optional single-transaction allowance path for allowlisted tokens verified to implement EIP-2612.

Required execution sequence:

1. Perform the same pause, allowlist, recipient, amount, fee, quote-version, and exact-msg.value checks as the standard token method.
2. Calculate the exact totalAmount.
3. Attempt:
   IERC20Permit(token).permit(msg.sender, address(this), totalAmount, permitDeadline, v, r, s).
4. Wrap the permit call in try/catch. A permit call may revert when a valid signature was already submitted/front-run or when an existing allowance makes the signature unnecessary.
5. Regardless of permit-call success or failure, read allowance and require it is now at least totalAmount.
6. Execute the standard SafeERC20 transfer loop.
7. Forward fee and emit events.

If allowance remains insufficient, revert InsufficientAllowance(token, required, current).

This design is intentionally compatible with OpenZeppelin guidance to tolerate a permit call failure and then verify allowance. A failed or front-run permit is not by itself fatal when adequate allowance already exists.

### 7.1 Permit boundaries

- The permit owner is always msg.sender; never accept a user-supplied arbitrary owner.
- The spender is always address(this).
- Permit value is exactly the batch total, not an unlimited approval.
- The deadline is checked by the token's permit implementation.
- Permit signatures are chain/domain-specific.
- Only canonical EIP-2612 is supported. DAI-style allowed/expiry permits are not EIP-2612 and must not be treated as such.
- Smart contract wallets that cannot create standard EIP-712 EOA permit signatures use the regular approval path.
- Do not assume a token supports Permit based only on the presence of a method selector. Confirm the exact implementation and execute integration tests.

## 8. Native ETH behavior

For batchSendNative:

1. Require contract not paused.
2. Validate recipients and amounts.
3. Calculate totalAmount.
4. Resolve fee and validate quote version/cap.
5. Require msg.value == totalAmount + feeWei.
6. For each recipient, execute a low-level value call: recipients[i].call{value: amounts[i]}("").
7. If any call fails, revert the entire transaction with NativeTransferFailed(index).
8. Transfer the service fee to treasury.
9. Emit batch and fee events.

Use call, not transfer or send, to avoid the 2300-gas stipend limitation. Apply nonReentrant to the external entry point.

Contract recipients that reject ETH or consume too much gas can cause the entire batch to revert. The frontend must disclose this risk for native ETH batches.

## 9. Shared input validation

For all batch methods:
- recipients.length > 0;
- recipients.length == amounts.length;
- recipients.length <= maxRecipients;
- every recipient is non-zero;
- every recipient differs from address(this);
- every amount is greater than zero;
- sum is calculated in checked uint256 arithmetic.

Duplicate recipient addresses are allowed by the contract. They represent multiple explicit rows and amounts. The frontend must warn and offer an explicit merge action; it must not silently change the list.

The contract does not reject msg.sender as a recipient. Self-transfers are valid ERC-20 behavior but should be highlighted in the UI.

## 10. Treasury behavior

- Treasury receives only service fees.
- Fee is transferred in native currency by a low-level call after the distribution loop.
- If the treasury transfer fails, revert the entire batch.
- Skip the treasury call when fee is zero.
- No withdraw function is required because the contract must not intentionally retain fees or user funds.
- There must be no owner function that can arbitrarily transfer user tokens from the contract.
- Treasury changes use a two-step process: owner calls proposeTreasury, proposed address calls acceptTreasury.
- Both functions emit events.

A forced native currency balance caused by mechanisms outside normal calls is not user custody. v1 does not add a generic owner sweep method; any later recovery function requires a separate review and specification change.

## 11. Administration

Required owner-only operations:
- change supported token status;
- update fee tiers;
- pause transfers;
- unpause transfers;
- propose a new treasury.

Ownership uses OpenZeppelin Ownable2Step. Production ownership must be transferred to a Safe multisig controlled by the project owner, not left on a developer EOA.

Owner powers and limitations must be disclosed publicly:
- owner can pause the service;
- owner can enable/disable supported tokens;
- owner can change service fee schedule;
- owner can propose a treasury change;
- owner cannot seize user tokens or withdraw arbitrary token balances from this contract;
- owner cannot upgrade deployed bytecode.

## 12. Events

Required events:

~~~solidity
event BatchExecuted(
    bytes32 indexed batchId,
    address indexed sender,
    address indexed asset, // address(0) means native ETH
    uint256 recipientCount,
    uint256 totalAmount,
    uint256 serviceFeeWei
);

event ServiceFeePaid(
    bytes32 indexed batchId,
    address indexed treasury,
    uint256 amountWei
);

event TokenSupportUpdated(address indexed token, bool supported);

event FeeScheduleUpdated(
    uint64 indexed scheduleVersion,
    uint16[] upperBounds,
    uint128[] feesWei
);

event TreasuryProposed(address indexed currentTreasury, address indexed pendingTreasury);
event TreasuryUpdated(address indexed previousTreasury, address indexed newTreasury);
~~~

Create batchId deterministically from chain ID, contract address, sender, and a per-sender monotonically increasing nonce:
keccak256(abi.encode(block.chainid, address(this), msg.sender, ++senderNonce[msg.sender])).

The nonce update, token/ETH transfers, fee transfer, and emitted events all revert atomically if any later operation fails.

Do not emit a per-recipient custom event in v1; standard ERC-20 Transfer logs plus transaction input and BatchExecuted event are sufficient and avoid unnecessary log gas. For native transfers, the transaction calldata is the authoritative recipient list.

## 13. Custom errors

Required errors or semantically equivalent custom errors:

- ZeroRecipients()
- LengthMismatch(uint256 recipientsLength, uint256 amountsLength)
- TooManyRecipients(uint256 supplied, uint256 maximum)
- ZeroRecipient(uint256 index)
- SelfRecipient(uint256 index)
- ZeroAmount(uint256 index)
- UnsupportedToken(address token)
- IncorrectMsgValue(uint256 expected, uint256 actual)
- FeeCapExceeded(uint256 currentFee, uint256 maxServiceFee)
- StaleFeeSchedule(uint64 expectedVersion, uint64 currentVersion)
- InsufficientAllowance(address token, uint256 required, uint256 current)
- NativeTransferFailed(uint256 index)
- FeeTransferFailed(address treasury, uint256 amount)
- InvalidFeeSchedule()
- InvalidTreasury()

Use custom errors rather than long revert strings. The frontend must decode these errors into human-readable messages.

## 14. Security invariants

The implementation must preserve all invariants:

1. A successful call distributes each requested amount exactly once at the token contract's nominal transfer level.
2. The sum of amounts is fully funded by msg.sender (ERC-20) or msg.value (native ETH).
3. The treasury receives exactly the quoted service fee, never a percentage of distributed value.
4. msg.value is exact; no accidental overpayment or underpayment is retained.
5. A failure at any point reverts all transfers, fee payment, nonce increment, and events.
6. Only allowlisted ERC-20 token contracts are called.
7. Reentrancy cannot enter a second public batch operation during a transfer/callback.
8. The quote version matches current fee configuration.
9. The sender is always the source of ERC-20 funds.
10. There is no user-token custody or arbitrary token-withdrawal function.

## 15. Gas and size tests

Benchmark at:
- Ethereum: 1, 10, 11, 50, 51, 100 recipients.
- L2: 1, 10, 11, 100, 101, 300, 301, 500 recipients.

At each tier, benchmark:
- native ETH sends to EOAs;
- ERC-20 transfers using the initial supported USDC deployment;
- ERC-20 with existing allowance;
- ERC-20 Permit path where supported.

The deployment-specific cap must be lowered if worst-case gas approaches a practical RPC/block limit or repeated simulations become unreliable. Never raise a cap based only on local mock-token measurements.

## 16. Required test classes

- Constructor validation.
- Fee tier selection and quote version.
- Exact msg.value.
- ERC-20 allowlist and transfer correctness.
- Non-standard token return behavior in test fixtures.
- Insufficient balance and allowance.
- EIP-2612 valid, invalid, expired, replayed/front-run, and insufficient-allowance paths.
- Duplicate recipients.
- Zero/self recipient.
- Native recipient revert and atomic rollback.
- Treasury revert and atomic rollback.
- Reentrancy attempt from malicious recipient/token fixture.
- Pause/unpause.
- Ownable2Step ownership and treasury handover.
- Fuzz tests for array lengths, counts, amounts, and fee boundaries.
