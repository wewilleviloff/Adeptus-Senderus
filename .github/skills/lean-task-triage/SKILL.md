---
name: lean-task-triage
description: Use when sizing a task, deciding whether planning or clarification is needed, or separating required scope from optional work. Apply only when the task needs triage.
---

# Lean Task Triage

## Procedure

1. Translate the request into one observable outcome.
2. Extract explicit constraints, non-goals, and acceptance conditions from the request and the relevant project specification.
3. Classify the task:
   - **Small and clear:** make the change directly; skip formal planning.
   - **Multi-step or risky:** create a short dependency-aware plan before editing.
   - **Blocked:** identify the single missing decision that prevents safe progress.
4. Inspect only the files and interfaces needed to resolve the task.
5. Keep optional improvements out of scope unless they are required to satisfy an acceptance condition.
6. Use a reversible, low-risk assumption when clarification is not essential; state it briefly.
7. Stop triage as soon as the task boundary and next action are clear.

## Output

For a complex task, provide a compact scope statement, ordered steps, affected areas, and verification gates. For a small task, do not produce a plan merely to show process.

## Avoid

- Rewriting the request at length.
- Creating elaborate plans for one-line changes.
- Asking questions whose answers are already present in the repository or conversation.
- Expanding the task with imagined future requirements.
