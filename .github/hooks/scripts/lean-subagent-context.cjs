#!/usr/bin/env node
"use strict";

// Copilot subagentStart hook: pass a small Lean policy to every spawned
// subagent. Do not log the event, prompt, transcript path, or other user data.
const fs = require("node:fs");

const ADDITIONAL_CONTEXT =
  "Apply the repository AGENTS.md lean policy throughout this subtask: inspect only relevant context, reuse existing solutions, make the smallest complete change, avoid duplicate tool calls and unrelated refactors, verify proportionally to risk, and stop when acceptance criteria are met. Correctness, security, and explicit requirements always take priority.";

function buildOutput(event) {
  if (!event || typeof event !== "object" || Array.isArray(event)) {
    return {};
  }

  return { additionalContext: ADDITIONAL_CONTEXT };
}

function main() {
  try {
    const raw = fs.readFileSync(0, "utf8");
    const event = raw.trim() ? JSON.parse(raw) : {};
    process.stdout.write(JSON.stringify(buildOutput(event)));
  } catch {
    // Context handoff is best-effort; never block a subagent because of it.
    process.stdout.write("{}");
  }
}

if (require.main === module) {
  main();
}

module.exports = { ADDITIONAL_CONTEXT, buildOutput };
