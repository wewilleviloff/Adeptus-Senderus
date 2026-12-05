"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const { evaluate } = require("./guard-multisend.cjs");

test("allows harmless shell commands", () => {
  assert.equal(evaluate({
    toolName: "bash",
    toolArgs: { command: "forge test -vvv && git status --short" }
  }), null);
});

test("blocks forge broadcast", () => {
  assert.match(evaluate({
    toolName: "bash",
    toolArgs: { command: "forge script script/Deploy.s.sol --rpc-url $RPC --broadcast" }
  }), /Broadcast deployment is blocked/);
});

test("blocks direct forge create", () => {
  assert.match(evaluate({
    toolName: "bash",
    toolArgs: { command: "forge create src/MultiSend.sol:MultiSend" }
  }), /Direct contract deployment is blocked/);
});

test("blocks cast send", () => {
  assert.match(evaluate({
    toolName: "bash",
    toolArgs: { command: "cast send 0x1111111111111111111111111111111111111111 'transfer(address,uint256)' 0x2222222222222222222222222222222222222222 1" }
  }), /On-chain transaction submission is blocked/);
});

test("blocks package publishing", () => {
  assert.match(evaluate({
    toolName: "powershell",
    toolArgs: { command: "npm publish" }
  }), /Package publishing is a release action/);
});

test("blocks force push and destructive git operations", () => {
  assert.match(evaluate({
    toolName: "bash",
    toolArgs: { command: "git push origin main --force" }
  }), /Force-push is blocked/);
  assert.match(evaluate({
    toolName: "bash",
    toolArgs: { command: "git reset --hard HEAD~1" }
  }), /Destructive git reset is blocked/);
  assert.match(evaluate({
    toolName: "bash",
    toolArgs: { command: "git clean -fd" }
  }), /Destructive git clean is blocked/);
});

test("ignores non-shell tools even if payload contains shell-like text", () => {
  assert.equal(evaluate({
    toolName: "edit",
    toolArgs: { content: "cast send is mentioned in documentation" }
  }), null);
});

test("extracts nested shell command argument", () => {
  assert.match(evaluate({
    toolName: "bash",
    toolArgs: { input: { command: "cast send 0xabc" } }
  }), /On-chain transaction submission is blocked/);
});
