# LEAN-AGENT — Always-on execution policy

## Purpose

LEAN-AGENT is a lightweight operating policy for coding agents. It reduces avoidable exploration, duplicate tool calls, unnecessary abstractions, speculative scope, oversized context, and post-completion polishing without lowering correctness, security, or acceptance quality.

It is not a separate agent, a mandatory slash command, a vector database, or a second project planner. The policy is automatically active through repository instructions.

## Design

The implementation uses three layers:

| Layer | Location | Loading behavior |
|---|---|---|
| Core policy | Repository-root AGENTS.md | Always available to supported agents in this repository |
| Copilot bridge | .github/copilot-instructions.md | Automatically included in Copilot workspace sessions |
| Focused skills | .github/skills/lean-*/SKILL.md | Loaded when the task description makes a skill relevant |
| Subagent handoff | .github/hooks/multisend-hooks.json + lean-subagent-context.cjs | Adds one short policy reminder when a subagent starts |
| Deterministic safety hook | Existing guard-multisend.cjs | Blocks selected dangerous commands; unchanged by LEAN |

Keep the always-on instructions short. Do not copy all skill procedures into AGENTS.md or load all Lean skills at session start. The six skills hold procedural detail and are selected only when useful.

## Core principles

1. Outcome first: identify the requested result, constraints, and acceptance conditions.
2. Inspect narrowly: read and search only what is needed; expand exploration when evidence requires it.
3. Reuse first: check current implementation, dependencies, and native capabilities before building.
4. Smallest complete change: avoid speculative features, premature abstractions, unnecessary dependencies, unrelated refactoring, and duplicate documentation.
5. Context discipline: bound tool output, avoid repeated reads and searches, and pass concise evidence-based summaries between agents.
6. Proportional verification: run the smallest sufficient checks, but preserve all security- and correctness-critical verification.
7. Evidence-based reporting: state only what was actually run and observed.
8. Stop on acceptance: do not keep polishing after the requested outcome and required checks are complete.

Correctness, security, data integrity, explicit user requirements, and repository specifications always outrank token or time savings.

## Skills

The skills below are available to Copilot and other compatible Agent Skills implementations. They are not a checklist that must be invoked for every task. Their descriptions determine when they are relevant.

| Skill | Use when |
|---|---|
| lean-task-triage | Sizing a task; deciding whether a plan or clarification is actually needed |
| lean-reuse-first | Before adding a dependency, abstraction, module, or new implementation |
| lean-minimal-implementation | Designing or changing code, APIs, architecture, schemas, or UI |
| lean-context-optimizer | Large repositories, lengthy outputs, resuming work, or delegation |
| lean-proportional-verification | Selecting tests, reviews, and validation for a change |
| lean-stop-when-done | Final review or stopping unnecessary post-completion iteration |

Manual slash invocation is optional. Normally, describe the task and let Copilot select a relevant skill. Do not invoke all six skills in sequence.

## Hook policy

Hooks are for deterministic checks and small automatic context handoffs. They should not ask another LLM to decide whether each tool call is necessary.

The existing preToolUse hook remains the repository's safety guard. The added subagentStart hook provides a short reminder to delegated agents because inheritance of all parent instructions is harness-dependent.

LEAN deliberately does not block repeated file reads, broad searches, package installs, or test commands using heuristics. Whether an action is redundant depends on task state and risk; a simplistic blocker could suppress necessary work. The always-on policy and focused skills guide these decisions without false-positive tool denials.

The subagent context hook is best-effort and fails open: malformed event input must not prevent legitimate work. It must not log prompts, transcript content, file contents, secrets, or tool arguments.

## VS Code setup

1. Pull the repository changes and open the repository root folder in VS Code.
2. Select **Copilot** as the Session Target in Chat/Agents. The selected harness determines which customization files are read.
3. Trust the workspace. Repository hooks do not run in an untrusted workspace.
4. Open **Chat: Open Customizations** from the Command Palette and inspect:
   - **Instructions**: AGENTS.md and .github/copilot-instructions.md are discovered.
   - **Skills**: the six lean-* skills appear alongside the existing project skills.
   - **Hooks**: multisend-hooks.json is discovered; sessionStart, preToolUse, and subagentStart entries are enabled.
5. Start a new Copilot session so the updated customizations are included.
6. Give the agent an ordinary task. Do not type a LEAN command or repeat the rules in the prompt.

Skills can also be called explicitly from the chat slash menu when desired, for example /lean-reuse-first. This is optional, not a required startup step.

### Verify discovery and behavior

Run from the repository root:

    node --test .github/hooks/scripts/guard-multisend.test.cjs .github/hooks/scripts/lean-subagent-context.test.cjs

Then start a fresh Copilot session and ask for a small, safe change without mentioning LEAN. Review the References/Instructions section (where available), tool activity, and git diff. Confirm that the agent:
- inspects only relevant files;
- reuses existing patterns;
- avoids unrelated edits;
- runs the appropriate focused check;
- reports only observed results.

Trigger one custom subagent and inspect the hook diagnostics to confirm the subagentStart hook ran. Unit tests validate the script's input/output behavior; they do not prove VS Code discovered or executed the hook. Verify both separately.

## Use across all VS Code projects

The files in this repository apply to this workspace. To make the Core policy personal and available in other Copilot workspaces, copy the concise contents of AGENTS.md into:

    Windows: %USERPROFILE%\.copilot\copilot-instructions.md
    macOS/Linux: ~/.copilot/copilot-instructions.md

Keep project-specific requirements in each repository's own AGENTS.md or .github/copilot-instructions.md. Do not copy Adeptus Senderus product invariants into unrelated projects.

For Codex, the corresponding personal instructions file is normally:

    ~/.codex/AGENTS.md

For Claude Code, use:

    ~/.claude/CLAUDE.md

Skills and Hooks have harness-specific locations and event formats. Do not assume that Copilot hook JSON works unchanged in Claude Code or Codex; migrate and test hooks using the selected harness's official format.

## Maintenance rules

- Keep AGENTS.md concise; put task procedures in skills.
- Add a new rule only when it prevents a recurring, evidenced failure.
- Prefer deleting or consolidating redundant rules over expanding the always-on prompt.
- Do not add a vector database for this policy.
- Re-test hooks after changing VS Code/Copilot versions or moving to a remote/container environment.
