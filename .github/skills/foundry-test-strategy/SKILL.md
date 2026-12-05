---
name: foundry-test-strategy
description: Designs and implements Foundry unit, fuzz, invariant, integration and gas tests for MultiSend v1. Use when implementing contract behavior, fixing findings or validating release limits.
---

# Foundry Test Strategy

## Test layers
1. Unit tests: one test per function behavior, boundary, custom error and admin operation.
2. Integration tests: realistic ERC-20, Permit token, EOA recipients, reverting recipients and treasury.
3. Fuzz tests: addresses, array lengths, amounts, fee boundaries, recipient counts and arbitrary call order.
4. Invariant tests: successful batches conserve amounts and fees; failed batches roll back all effects; no unexpected asset custody remains.
5. Gas benchmarks: exact tier boundaries for native ETH, ERC-20 existing allowance and Permit where supported.

## Required edge cases
- empty/mismatched/oversized arrays;
- zero address, MultiSend self-recipient, zero amount and duplicate recipients;
- insufficient token balance/allowance;
- unsupported/paused token path;
- fee underpayment, overpayment, stale version, fee cap;
- each fee tier boundary;
- token false-return, no-return and revert fixtures;
- valid, expired, invalid and replayed/front-run Permit;
- Permit failure with sufficient prior allowance;
- ETH recipient revert, gas-heavy receiver, reentrancy attempt;
- treasury failure;
- ownership/treasury pending accept and pause controls.

## Commands
- forge fmt --check
- forge build
- forge test -vvv
- forge test --gas-report
- forge coverage

## Reporting
Record compiler/config version, test count, failures, fuzz runs, gas observations and skipped cases. Mocks demonstrate the contract's behavior against the mock; they do not prove a live token supports EIP-2612 or has standard transfer semantics.
