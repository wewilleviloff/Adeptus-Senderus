---
name: multisend-task-planning
description: Breaks MultiSend v1 feature requests into specification-traceable tasks, dependencies, agent assignments, commands and acceptance gates. Use before implementation or when scope or requirements are unclear.
---

# MultiSend Task Planning

## Read first
Read docs/01 through docs/08 and inspect the current repository tree, git status and latest commit.

## Procedure
1. Restate the requested outcome and distinguish in-scope from out-of-scope.
2. Identify relevant source-of-truth sections and acceptance criteria.
3. Inspect actual implementation before proposing new files or APIs.
4. Identify dependencies between contract, tests, config, frontend and release work.
5. Divide work into small changes that can be reviewed independently.
6. Assign one specialist agent and only the skills needed for each task.
7. Specify files to create/change, tests, terminal commands and expected evidence.
8. Identify decisions that require human approval.
9. Add an explicit stop condition for security or specification conflicts.

## Plan format
For each task provide:
- ID and objective;
- prerequisite task IDs;
- responsible agent;
- required skill(s);
- expected files;
- implementation notes;
- test commands;
- acceptance criteria;
- risks/manual approvals.

## Hard constraints
Do not change the v1 public ABI, support scope, fee model, atomicity, custody model or network limits by implication. Do not invent addresses, Permit capability, gas figures or completed test results. Do not plan agent-driven mainnet deployment or real-fund operations.
