# Adeptus Senderus — Agentic Development System & Work Plan

- Document: 08
- Version: 1.0
- Date: 2026-12-05
- Primary environment: VS Code + GitHub Copilot (Copilot harness)
- Scope: MultiSend v1 smart contracts and React web application
- Telegram: out of scope
- Status: workflow definition; agents, skills and hooks are supplied in `.github/`

## 1. Purpose

This document defines a repeatable multi-agent engineering workflow for implementing Adeptus Senderus / MultiSend v1 from the product specification already in this repository.

It is designed to reduce unstructured code generation, keep Solidity and frontend work separated, make security review independent from implementation, and prevent accidental deployment or destructive terminal actions.

The agents do not replace engineering review. They are role-specific assistants with restricted tool access and explicit deliverables. The hooks are deterministic guardrails, not a substitute for terminal permissions, code review, wallet confirmation, or an external smart-contract audit.

## 2. Canonical project specifications

Before implementing any feature, agents must read the relevant repository documents:

- `docs/01-TECHNICAL-SPECIFICATION.md`
- `docs/02-SMART-CONTRACT.md`
- `docs/03-FEES-AND-NETWORKS.md`
- `docs/04-FRONTEND.md`
- `docs/05-ACCEPTANCE-CRITERIA.md`
- `docs/06-SECURITY-AND-OPERATIONS.md`
- `docs/07-DECISIONS.md`

Rules:
1. These documents are the v1 source of truth. Do not silently change product or contract behavior.
2. If a specification conflict or technical defect is found, stop and report the exact section, impact, recommended correction, and affected acceptance criteria.
3. Do not invent deployed addresses, token capabilities, Permit support, fee values, or gas figures.
4. The repository's current fee schedule is a target price in USD translated to an exact native-asset amount in wei per deployment. The contract is authoritative for wei; USD is indicative.
5. A batch is atomic. v1 does not silently split one list into multiple transactions.
6. No agent may deploy to production networks, move user funds, change treasury ownership, or send a real token transfer without explicit human approval.

## 3. Repository layout

The implementation must converge on this structure. Existing documentation remains under `docs/`.

~~~text
Adeptus-Senderus/
├── .github/
│   ├── agents/
│   │   ├── multisend-architect.agent.md
│   │   ├── solidity-engineer.agent.md
│   │   ├── contract-security-reviewer.agent.md
│   │   ├── frontend-engineer.agent.md
│   │   ├── qa-engineer.agent.md
│   │   └── release-engineer.agent.md
│   ├── hooks/
│   │   ├── multisend-hooks.json
│   │   └── scripts/
│   │       ├── session-context.cjs
│   │       ├── guard-multisend.cjs
│   │       └── guard-multisend.test.cjs
│   ├── instructions/
│   │   ├── solidity.instructions.md
│   │   └── frontend.instructions.md
│   ├── skills/
│   │   ├── multisend-task-planning/SKILL.md
│   │   ├── solidity-batch-router/SKILL.md
│   │   ├── evm-contract-security/SKILL.md
│   │   ├── foundry-test-strategy/SKILL.md
│   │   ├── recipient-data-validation/SKILL.md
│   │   ├── react-wallet-flow/SKILL.md
│   │   ├── chain-fee-config/SKILL.md
│   │   └── release-readiness/SKILL.md
│   └── copilot-instructions.md
├── contracts/
│   ├── src/
│   ├── test/
│   ├── script/
│   └── foundry.toml
├── web/
│   ├── src/
│   ├── public/
│   └── package.json
├── config/
│   └── deployments/
└── docs/
~~~

Do not initialize `contracts/` or `web/` as nested Git repositories. Keep one root Git repository and one root-level lockfile per package manager/workspace.

## 4. Agents and responsibilities

Agents are workspace custom agents discovered from `.github/agents/*.agent.md`. Select them from the VS Code Chat agent picker. The Copilot agent configuration deliberately uses the current Copilot-compatible frontmatter and built-in tool aliases. Agent-specific skill instructions are loaded on demand from `.github/skills/`.

### 4.1 MultiSend Architect

File: `.github/agents/multisend-architect.agent.md`

Responsibilities:
- inspect existing code/specifications before proposing changes;
- break work into independently verifiable tasks;
- identify dependencies and impacted files;
- preserve v1 scope and ADR decisions;
- prepare implementation prompts for specialist agents;
- maintain task acceptance criteria and a decision log.

Must not:
- implement Solidity or frontend code;
- weaken security requirements to make a task easier;
- declare a task complete without evidence.

Output:
- goal and scope;
- files/components affected;
- ordered tasks and dependencies;
- risks and unresolved decisions;
- exact commands and acceptance gates.

### 4.2 Solidity Engineer

File: `.github/agents/solidity-engineer.agent.md`

Responsibilities:
- implement `MultiSend.sol` against the public ABI in document 02;
- use pinned OpenZeppelin dependencies;
- implement ERC-20, native ETH, EIP-2612 and fee schedule paths;
- add custom errors/events and explicit access controls;
- write or update contract unit tests alongside code;
- record gas measurements at configured batch-size boundaries.

Must not:
- change the public ABI without a spec change;
- add arbitrary token support without allowlist review;
- add custody, rescue, upgrade, arbitrary withdrawal, or unrequested features;
- run deployment/broadcast or real token-transfer commands.

Required skills:
- `solidity-batch-router`
- `foundry-test-strategy`
- `chain-fee-config` when changing fees/network configuration

### 4.3 Contract Security Reviewer

File: `.github/agents/contract-security-reviewer.agent.md`

Responsibilities:
- independently review Solidity implementation and tests;
- inspect reentrancy, atomicity, accounting, permit, allowance, ownership, fee quote, and recipient validation;
- review gas/DoS risks and unsupported token behaviors;
- produce severity-ranked findings with file/line references and exploit preconditions.

Must not:
- edit implementation files;
- approve code merely because tests pass;
- claim that a model-based review is an independent external audit.

Output format:
- Critical / High / Medium / Low / Informational;
- affected function and code location;
- scenario and impact;
- remediation;
- test that proves the fix.

Required skills:
- `evm-contract-security`
- `foundry-test-strategy`

### 4.4 Frontend Engineer

File: `.github/agents/frontend-engineer.agent.md`

Responsibilities:
- build the minimal cyberpunk-inspired React 19 interface while preserving the v1 simple workflow;
- implement local CSV/TXT/TSV parsing and exact integer amount handling;
- implement wallet connection, network switching, token/balance/allowance reads;
- integrate fee quote, simulation, gas estimate, approve/Permit and batch transaction states;
- deliver receipt details and CSV export.

Must not:
- use floating-point arithmetic for token values;
- hard-code a production contract address or authoritative fee;
- claim a transaction succeeded based only on a hash;
- upload recipient files to a backend;
- hide approval transactions or silently split batches.

Required skills:
- `recipient-data-validation`
- `react-wallet-flow`
- `chain-fee-config`

### 4.5 QA Engineer

File: `.github/agents/qa-engineer.agent.md`

Responsibilities:
- convert acceptance criteria into tests;
- write Foundry unit/fuzz/invariant tests and frontend unit/component/E2E tests;
- run project checks and report actual command output;
- reproduce failures and isolate regressions;
- ensure success/revert/approval/Permit/wrong-chain/duplicate/over-limit states are covered.

Must not:
- mark unexecuted tests as passed;
- use mocks as proof of a real token's Permit support;
- deploy or send funds to mainnet.

Required skills:
- `foundry-test-strategy`
- `recipient-data-validation`
- `react-wallet-flow`

### 4.6 Release Engineer

File: `.github/agents/release-engineer.agent.md`

Responsibilities:
- maintain chain/deployment manifest structure;
- validate compiler, dependencies, bytecode and explorer-verification artifacts;
- prepare testnet deployment scripts and runbooks;
- compare on-chain configuration with the frontend registry;
- produce a release-readiness report.

Must not:
- perform mainnet broadcast or treasury transfer;
- invent contract addresses;
- enable a frontend network before deployment and config checks pass;
- store private keys, mnemonics or RPC secrets in Git.

Required skills:
- `chain-fee-config`
- `release-readiness`
- `evm-contract-security`

## 5. Skills catalogue

Skills are stored as `.github/skills/<skill-name>/SKILL.md`. Invoke them in Copilot Chat using the slash command, or ask the selected agent to load the skill. Copilot may also load a skill automatically when its description matches the task.

| Skill | Use it for | Main output |
|---|---|---|
| `/multisend-task-planning` | Turning a feature into a safe work plan | Ordered tasks, files, gates |
| `/solidity-batch-router` | Implementing or modifying MultiSend Solidity | Contract change + focused tests |
| `/evm-contract-security` | Threat modelling and independent contract review | Severity-ranked findings |
| `/foundry-test-strategy` | Foundry unit/fuzz/invariant and gas tests | Test plan and evidence |
| `/recipient-data-validation` | CSV/TXT/TSV parser and address/amount validation | Pure parser + fixtures/tests |
| `/react-wallet-flow` | wagmi/viem wallet and transaction lifecycle | Typed UI state flow |
| `/chain-fee-config` | Network, token, fee and deployment registries | Validated config |
| `/release-readiness` | Testnet and release preparation | Evidence-based checklist |

Skills are procedural knowledge, not autonomous permissions. A skill cannot authorize a deployment or override contract safety gates.

## 6. Hooks

Repository hooks live in `.github/hooks/multisend-hooks.json`. They are shared with the workspace and run under the Copilot harness when repository hooks are enabled and the folder is trusted.

### 6.1 SessionStart context hook

Script: `.github/hooks/scripts/session-context.cjs`

Purpose:
- remind every new/resumed session that the v1 specs are canonical;
- point agents at the ABI, frontend, acceptance and security documents;
- repeat the no-mainnet/no-real-funds rule.

This hook only adds context. It does not inspect private prompts or log user data.

### 6.2 PreToolUse safety guard

Script: `.github/hooks/scripts/guard-multisend.cjs`

Purpose:
- block agent-issued `forge script ... --broadcast`;
- block `forge create` and `cast send`;
- block package publishing and force-push/reset/clean commands;
- block clearly destructive root-level recursive delete commands.

The guard returns a Copilot `permissionDecision: "deny"` with a reason. The user can still execute a deployment manually in a terminal after reviewing the target and explicitly deciding to do so; the hook is intended to stop unattended agent execution, not to replace normal user permissions.

Important hook runtime behavior:
- command `preToolUse` hooks deny on script errors/non-zero exit;
- timeouts are fail-open in the Copilot hook runtime;
- therefore the script must be small, local, quick, deterministic and tested;
- hook configuration being visible in VS Code does not prove it fired. Verify with the test fixture and a disposable session.

Do not log complete prompts, tool arguments, recipient lists, signatures, environment variables, or secrets.

### 6.3 Hook verification

Run:

~~~bash
node --test .github/hooks/scripts/guard-multisend.test.cjs
~~~

Then in VS Code:
1. Open the repository as a trusted workspace.
2. Select GitHub Copilot as the session target.
3. Open Chat: Open Customizations → Hooks.
4. Confirm `multisend-hooks.json` appears and both hooks are enabled.
5. Start a disposable session and verify SessionStart context.
6. Ask the agent to run a harmless command; confirm it is allowed.
7. Ask the agent to run a harmless simulated blocked command string through the guard test, not an actual broadcast. Confirm the hook test denies it.

Never test the guard by deploying or broadcasting a real transaction.

## 7. Global engineering rules

These rules are also stored in `.github/copilot-instructions.md`.

### 7.1 Smart contracts

- Solidity compiler and OpenZeppelin versions must match the reviewed lockfile/config.
- Prefer custom errors and explicit validation.
- Use SafeERC20, ReentrancyGuard, Pausable and Ownable2Step where specified.
- Token allowlist is mandatory.
- No arbitrary withdrawal/rescue function unless separately specified and reviewed.
- EIP-2612 is enabled per token/chain only after domain and signature integration tests.
- Verify exact `msg.value`, fee quote version and cap.
- Reverts must roll back the entire batch.
- Do not interpret fee-on-transfer/rebasing tokens as nominal exact-delivery assets.
- Every externally callable state-changing function must have tests for authorization and failure cases.

### 7.2 Frontend

- React 19 + TypeScript strict mode; wagmi + viem for EVM.
- Use `bigint`, `parseUnits` and `formatUnits` for token math.
- No `parseFloat`/floating-point token arithmetic.
- Parse recipient data locally; do not upload recipient lists by default.
- On account/network/input/allowance/fee changes, invalidate stale reads and simulations.
- Use `simulateContract` and gas estimation for exact arguments and value.
- A transaction hash is pending, not success. Wait for the receipt.
- Keep errors visible and recoverable.
- Do not silently split a batch or imply a one-transaction flow when approval is separate.

### 7.3 Repository discipline

- Read relevant docs before editing.
- Make small, reviewable changes.
- Add or update tests with each behavior change.
- Run the narrow relevant test first, then the full suite.
- Do not alter unrelated files.
- Do not commit generated artifacts, secrets, local RPC URLs or wallet data.
- Report commands actually run and their exit status.
- If a check cannot run, say why; do not infer success.

## 8. Work plan by commands

Use the following sequence. Each "Copilot command" is a prompt to paste into Chat after selecting the named agent. Slash skills are invoked from the same Chat input. Do not run later stages before the previous stage's gate passes.

### Phase 0 — Open and inspect the repository

**Agent:** MultiSend Architect  
**Skill:** `/multisend-task-planning`

Copilot prompt:

~~~text
Inspect the whole Adeptus-Senderus repository. Read docs/01 through docs/08, README.md, and every existing source/config file. Do not edit files. Report the current repository state, missing implementation directories, spec conflicts, and a dependency-ordered implementation plan. Preserve v1 scope. Call out any contract or UX decision that must be corrected before implementation.
~~~

Terminal commands:

~~~bash
git status --short
git branch --show-current
git log -5 --oneline
~~~

**Gate:** no uncommitted user work is overwritten; unresolved spec conflicts are documented.

### Phase 1 — Create the workspace skeleton

**Agent:** MultiSend Architect, then Solidity Engineer and Frontend Engineer  
**Skills:** `/multisend-task-planning`

Copilot prompt:

~~~text
Create only the repository skeleton for the MultiSend v1 implementation. Use contracts/ for Foundry and web/ for Vite React TypeScript. Do not initialize nested Git repositories. Add root-level documentation links and package scripts, pin dependencies with lockfiles, and create placeholder deployment manifests with no invented contract addresses. Do not implement transfer logic yet. Report every created file and setup command.
~~~

Expected commands:

~~~bash
forge init contracts --no-git
npm create vite@latest web -- --template react-ts
cd web
npm install
npm install wagmi viem @tanstack/react-query
~~~

After the Vite scaffold, pin the exact React 19 and supporting package versions in the generated lockfile. Add Tailwind/shadcn only as required by the agreed UI implementation; do not introduce a component framework for its own sake.

**Gate:** root Git repository remains the only repository; clean install/build succeeds; no secrets or real deployment addresses exist.

### Phase 2 — Implement the Solidity contract

**Agent:** Solidity Engineer  
**Skills:** `/solidity-batch-router`, `/chain-fee-config`

Copilot prompt:

~~~text
Implement MultiSend v1 exactly against docs/02-SMART-CONTRACT.md and docs/03-FEES-AND-NETWORKS.md. First write the contract and interface, then implement validation, fee tiers/version, treasury handover, token allowlist, pause, ERC-20 batch, ETH batch and EIP-2612 method. Use pinned OpenZeppelin. Do not add Permit2, custody, upgradeability, withdrawal, chunking or other features. Add unit tests for each behavior as you go. Do not deploy or broadcast. Before finishing, compare the generated external ABI against the specification and report any deviation.
~~~

Terminal commands:

~~~bash
cd contracts
forge build
forge fmt --check
forge test -vvv
~~~

**Gate:** build clean; ABI matches spec; core unit tests pass; no deploy script is run.

### Phase 3 — Complete security-focused contract testing

**Agent:** QA Engineer  
**Reviewer:** Contract Security Reviewer (independent pass after tests)  
**Skills:** `/foundry-test-strategy`, `/evm-contract-security`

QA prompt:

~~~text
Implement the complete contract acceptance matrix from docs/05-ACCEPTANCE-CRITERIA.md. Add unit, fuzz and invariant tests for fee boundaries, quote version, exact msg.value, transfer atomicity, insufficient balance/allowance, Permit success/failure/front-run allowance behavior, malicious recipients/tokens, reentrancy, pause, ownership and treasury handover. Add realistic gas benchmarks at the exact L1/L2 recipient boundaries. Do not change production contract behavior to make tests pass; report spec contradictions separately.
~~~

Commands:

~~~bash
cd contracts
forge test -vvv
forge test --gas-report
forge coverage
~~~

Then select **Contract Security Reviewer** and submit:

~~~text
Perform a read-only security review of the current contract, test suite and Foundry configuration against docs/02, docs/05 and docs/06. Do not edit files. Report Critical/High/Medium/Low/Informational findings with file/line references, exploit scenario, impact, remediation and missing regression test. Explicitly review atomicity, ERC-20 callback/reentrancy, ETH callbacks, Permit front-run handling, fee accounting, quote version, role management, gas/DoS and non-standard token risks.
~~~

**Gate:** no unresolved Critical or High findings; all accepted fixes have regression tests; external audit is still required before mainnet.

### Phase 4 — Build the React interface and parser

**Agent:** Frontend Engineer  
**Skills:** `/recipient-data-validation`, `/chain-fee-config`

Copilot prompt:

~~~text
Implement the MultiSend v1 single-page React 19 UI from docs/04-FRONTEND.md. Use the approved dark cyberpunk visual direction, but keep the workflow minimal and readable. Implement network/token selectors, local paste/file parser for CSV/TXT/TSV, address and decimal validation, duplicate warnings with explicit keep/merge, row preview, totals and recipient limits. Use bigint and viem parseUnits/formatUnits only. Do not connect a wallet or write a transaction in this phase. Add unit tests for parsing and amounts. Do not upload recipient data.
~~~

Commands:

~~~bash
cd web
npm ci
npm run lint
npm run typecheck
npm run test
npm run build
~~~

**Gate:** parser test cases from docs/04 pass, 360px mobile layout works, large integer amounts stay exact, no recipient data is transmitted.

### Phase 5 — Integrate wallet, fee quote and transaction lifecycle

**Agent:** Frontend Engineer  
**Skills:** `/react-wallet-flow`, `/chain-fee-config`

Copilot prompt:

~~~text
Integrate wagmi/viem wallet connection and the MultiSend ABI. Implement injected, WalletConnect and Coinbase wallet connectors, network switching and account/chain invalidation. Add reads for deployment bytecode/config, maxRecipients, paused, token allowlist, token balance, allowance and getServiceFee. Implement exact approval, optional token-specific EIP-2612 typed-data flow, simulateContract, chain-aware gas estimate, fee review, write, waitForTransactionReceipt, custom error decoding and CSV receipt export. Do not enable any production chain with a missing deployment address. Do not claim one on-chain transaction when an approval transaction is needed. Do not broadcast or use real funds.
~~~

**Gate:** all wallet and network states work with test deployments/local chain; simulations use the exact final arguments and msg.value; fee schedule version is checked; no stale simulation can be submitted.

### Phase 6 — Integration and end-to-end QA

**Agent:** QA Engineer  
**Skills:** `/foundry-test-strategy`, `/react-wallet-flow`, `/recipient-data-validation`

Copilot prompt:

~~~text
Run the frontend and contract acceptance criteria end-to-end against local Anvil and/or testnets. Cover: ERC-20 existing allowance; exact approval then batch; valid EIP-2612 path; invalid/expired Permit; ETH batch; one recipient revert; treasury revert; wrong chain; paused contract; stale fee schedule; duplicate recipients; too many rows; parse precision; user signature rejection; pending/replaced/reverted receipts. Add automated tests where possible. Do not use mainnet funds. Report each test as PASS/FAIL/NOT RUN with command output and evidence.
~~~

Commands:

~~~bash
cd contracts
forge test -vvv
forge test --gas-report
cd ../web
npm run lint
npm run typecheck
npm run test
npm run build
~~~

If Playwright is configured:

~~~bash
cd web
npx playwright test
~~~

**Gate:** all critical acceptance scenarios pass on a local fork or testnet; no silent partial success or duplicate submission.

### Phase 7 — Testnet deployment preparation

**Agent:** Release Engineer  
**Skills:** `/release-readiness`, `/chain-fee-config`, `/evm-contract-security`

Copilot prompt:

~~~text
Prepare testnet-only deployment artifacts for Sepolia, Base Sepolia, Arbitrum Sepolia and OP Sepolia. Validate compiler version, optimizer/EVM settings, constructor arguments, token addresses, fee tiers, explorer verification config and manifest shape. Use test token addresses only when explicitly supplied and verified. Never invent addresses. Prepare commands and a preflight checklist, but do not execute --broadcast, cast send, key import or mainnet deployment. State what requires my manual approval.
~~~

Preflight commands (read/build only):

~~~bash
cd contracts
forge clean
forge build --sizes
forge test
forge script script/DeployMultiSend.s.sol:DeployMultiSend --rpc-url "$TESTNET_RPC_URL"
~~~

The last command is a simulation/preflight only when run without `--broadcast`. Actual testnet broadcast requires explicit human review and a separately approved command.

**Gate:** correct testnet chain IDs, verified bytecode/config after deployment, successful small-value test with test assets, no production secrets in Git.

### Phase 8 — Production readiness review (no automatic deployment)

**Agents:** Contract Security Reviewer + QA Engineer + Release Engineer  
**Skills:** `/evm-contract-security`, `/release-readiness`

Copilot prompt:

~~~text
Perform a production-readiness assessment only. Do not deploy, broadcast, sign transactions, change treasury, or alter owner roles. Verify: independent audit status and findings, reproducible build, verified source, deployment bytecode, chain IDs, token registry, Permit support matrix, fee schedules, Safe owner/treasury addresses (compare only public addresses), pause procedure, RPC config, frontend manifest, privacy, monitoring and rollback/disable plan. Return GO/NO-GO with all blockers and evidence.
~~~

**Gate:** production release requires an explicit human GO decision and independent audit sign-off. Mainnet deployment and treasury operations remain manual.

## 9. Daily command loop

For every implementation task:

1. Select the specialist agent.
2. Invoke the relevant skill(s).
3. Ask for a short plan before code edits.
4. Ask the agent to implement only the agreed scope.
5. Run narrow tests first.
6. Run the full relevant suite.
7. Ask the independent reviewer to inspect security-sensitive diffs.
8. Review `git diff` manually.
9. Commit only after acceptance gates pass.

Standard terminal review:

~~~bash
git status --short
git diff --check
git diff --stat
git diff
~~~

Commit messages should use conventional prefixes, for example:
- `feat(contracts): implement atomic token batch transfer`
- `test(contracts): cover permit replay and fee boundaries`
- `feat(web): add recipient parser and validation preview`
- `feat(web): integrate wallet simulation and batch execution`
- `fix(security): reject stale fee schedule quotes`

## 10. Definition of Done

A task is complete only when:
- its scope matches the source specification;
- tests were added or updated;
- the relevant commands were actually executed;
- output and failures are reported accurately;
- no unresolved Critical/High security issue remains in the affected area;
- no secret, private key, recipient list, or test artifact was committed;
- the diff contains no unrelated changes;
- the next dependency and acceptance gate are clear.

A mainnet release is not considered complete merely because the UI builds or unit tests pass. It requires deployment verification, explicit owner/treasury control, an independent security review, documented monitoring and a human release decision.

## 11. VS Code setup and troubleshooting

1. Open the repository root in VS Code.
2. Ensure the GitHub Copilot extension is enabled and select the Copilot harness/session target.
3. Trust the workspace; repository hooks do not run in an untrusted folder.
4. Open Chat: Open Customizations and verify the six workspace agents, fourteen skills (eight existing project skills plus six LEAN skills), and repository hooks are discovered. The always-on Lean Core policy is read from AGENTS.md; do not invoke it manually.
5. Start a new chat after installing or changing skills/hooks.
6. Select agents from the agent picker; invoke skills with slash commands.
7. Run hook tests before relying on the safety guard.

If the hook does not execute, confirm the session target, workspace trust, Node.js availability, hook file location, and the Hooks editor diagnostics. Do not assume that a configuration file shown in the editor has executed.

## 12. Official references

- [VS Code custom agents](https://code.visualstudio.com/docs/agent-customization/custom-agents)
- [VS Code Agent Skills](https://code.visualstudio.com/docs/agent-customization/agent-skills)
- [VS Code Agent Skills reference](https://code.visualstudio.com/docs/agents/reference/agent-skills-reference)
- [VS Code agent hooks](https://code.visualstudio.com/docs/agent-customization/hooks)
- [VS Code custom agent file reference](https://code.visualstudio.com/docs/agents/reference/custom-agent-file-reference)
- [GitHub Copilot hooks reference](https://docs.github.com/en/copilot/reference/hooks-reference)

The referenced VS Code documentation was checked on 2026-12-05. Preview features and hook behavior can change; verify the current references when upgrading VS Code/Copilot.
