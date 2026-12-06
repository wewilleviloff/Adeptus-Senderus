---
name: lean-context-optimizer
description: Use when exploring a large repository, handling lengthy command output, resuming work, or coordinating agents; reduce irrelevant context without losing evidence needed for decisions.
---

# Lean Context Optimizer

## Procedure

1. Define the question each read, search, or command is intended to answer.
2. Search filenames and symbols first; open only the most relevant ranges or files.
3. Bound command output with filters, line ranges, summaries, or targeted test selection. Prefer structured output when available.
4. Reuse prior findings while they remain valid. Re-read only when files changed, evidence was incomplete, or a decision needs fresh confirmation.
5. For large outputs, extract the relevant facts, paths, errors, and evidence. Do not paste or repeat the entire output in later messages.
6. For subagents, delegate a bounded question and request findings, evidence, changed paths, and unresolved risks—not a transcript of the work.
7. On resume or context compaction, preserve the objective, decisions, current state, changed paths, test status, blockers, and next action. Omit narrative history that does not affect the next decision.

## Quality guard

Never discard a detail needed for correctness, security, reproducibility, or acceptance. Do not infer success from a truncated output. If output was truncated, fetch the missing targeted section rather than repeating the entire command.

## Avoid

- Reading the whole repository by default.
- Repeating large file contents in summaries.
- Re-running successful commands without a reason.
- Asking every subagent to return its full chain of work.
