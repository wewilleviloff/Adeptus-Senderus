#!/usr/bin/env node
"use strict";

const fs = require("node:fs");

const SHELL_TOOLS = new Set([
  "bash",
  "powershell",
  "terminal",
  "run_in_terminal",
  "shell",
  "execute"
]);

function extractCommand(args) {
  if (typeof args === "string") return args;
  if (!args || typeof args !== "object") return "";

  const preferredKeys = new Set([
    "command",
    "cmd",
    "script",
    "shellcommand",
    "commandline",
    "terminalcommand",
    "command_line",
    "terminal_command"
  ]);

  const found = [];
  const visit = (value, key = "") => {
    if (typeof value === "string") {
      if (preferredKeys.has(String(key).toLowerCase())) found.push(value);
      return;
    }
    if (Array.isArray(value)) {
      for (const item of value) visit(item, key);
      return;
    }
    if (value && typeof value === "object") {
      for (const [childKey, childValue] of Object.entries(value)) {
        visit(childValue, childKey);
      }
    }
  };
  visit(args);
  return found.join("\n");
}

function evaluate(event) {
  const toolName = String(event?.toolName ?? event?.tool_name ?? "").toLowerCase();
  if (!SHELL_TOOLS.has(toolName)) return null;

  const command = extractCommand(event?.toolArgs ?? event?.tool_input);
  if (!command) return null;

  const rules = [
    {
      pattern: /\bforge\s+script\b[\s\S]*?--broadcast\b/i,
      reason: "Broadcast deployment is blocked for agents. Review the target and run deployment manually after explicit approval."
    },
    {
      pattern: /\bforge\s+create\b/i,
      reason: "Direct contract deployment is blocked for agents. Prepare and review a deployment plan; do not deploy automatically."
    },
    {
      pattern: /\bcast\s+send\b/i,
      reason: "On-chain transaction submission is blocked for agents. Never send real funds or sign transactions autonomously."
    },
    {
      pattern: /\b(?:npm|pnpm|yarn)\s+publish\b/i,
      reason: "Package publishing is a release action and requires manual approval."
    },
    {
      pattern: /\bgit\s+push\b[\s\S]*?(?:--force(?:-with-lease)?\b|\s-f(?:\s|$))/i,
      reason: "Force-push is blocked to protect repository history."
    },
    {
      pattern: /\bgit\s+reset\b[\s\S]*?--hard\b/i,
      reason: "Destructive git reset is blocked. Preserve and review working tree changes manually."
    },
    {
      pattern: /\bgit\s+clean\b[\s\S]*?(?:--force|\s-[a-z]*f[a-z]*)/i,
      reason: "Destructive git clean is blocked. Inspect untracked files before removing anything."
    },
    {
      pattern: /\brm\s+-[a-z]*r[a-z]*f[a-z]*\s+(?:\/|~(?:\/|\s|$)|\.{1,2}(?:\/|\s|$))/i,
      reason: "Root or home recursive deletion is blocked."
    },
    {
      pattern: /\bremove-item\b[\s\S]*?(?:-recurse|-[a-z]*r[a-z]*)[\s\S]*?(?:-force|-[a-z]*f[a-z]*)[\s\S]*?(?:[A-Z]:\\(?:\s|$)|\\\\[^\s]+\\|\$env:USERPROFILE)/i,
      reason: "Potentially destructive PowerShell recursive deletion is blocked."
    }
  ];

  for (const rule of rules) {
    if (rule.pattern.test(command)) return rule.reason;
  }
  return null;
}

function main() {
  try {
    const raw = fs.readFileSync(0, "utf8");
    const event = raw.trim() ? JSON.parse(raw) : {};
    const reason = evaluate(event);
    if (reason) {
      process.stdout.write(JSON.stringify({
        permissionDecision: "deny",
        permissionDecisionReason: reason
      }));
    } else {
      process.stdout.write("{}");
    }
  } catch (error) {
    // preToolUse command hooks are fail-closed on non-zero exit. Malformed input
    // is treated as a deny rather than silently disabling the guard.
    process.stderr.write("MultiSend preToolUse guard failed to parse its input.\n");
    process.exitCode = 2;
  }
}

if (require.main === module) main();

module.exports = { evaluate, extractCommand };
