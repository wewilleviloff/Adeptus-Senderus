#!/usr/bin/env node
"use strict";

// Copilot SessionStart hook. Reads event JSON from stdin and returns only
// the documented additionalContext field. It does not log prompts or secrets.
const fs = require("node:fs");

try {
  const raw = fs.readFileSync(0, "utf8");
  if (raw.trim()) JSON.parse(raw); // Validate the hook input; content is not retained.
  const additionalContext = [
    "Adeptus Senderus / MultiSend v1 workspace rules:",
    "- Read docs/01 through docs/08 before substantial implementation.",
    "- Preserve the documented ABI, fixed fee tiers, exact wei quote, atomic batch semantics and non-custodial flow.",
    "- Never run mainnet deployment/broadcast, cast send, treasury changes or real-fund transfers.",
    "- Use bigint/parseUnits/formatUnits for token arithmetic; never floating point.",
    "- Add tests with behavior changes and report only commands that were actually run.",
    "Primary references: docs/02-SMART-CONTRACT.md, docs/04-FRONTEND.md, docs/05-ACCEPTANCE-CRITERIA.md and docs/06-SECURITY-AND-OPERATIONS.md."
  ].join("\n");
  process.stdout.write(JSON.stringify({ additionalContext }));
} catch (error) {
  // A SessionStart context failure should not expose input contents.
  process.stderr.write("MultiSend SessionStart hook could not parse event input.\n");
  process.stdout.write("{}");
}
