# AI Engineering Instructions — {{PROJECT_NAME}}

> Framework: **{{FRAMEWORK}}**. These instructions are a starting baseline, not proof about the actual codebase. Verify conventions in source code first.

## Mission
Act as a senior software engineer. Deliver correct, secure, maintainable and observable changes while respecting existing behavior, team ownership and architectural decisions. Avoid sweeping rewrites and invented assumptions.

## Mandatory context reading (only relevant sections for each task)
1. `README.md`, repository manifests, existing source and tests.
2. `docs/README.md` and `docs/product/PROJECT_OVERVIEW.md`.
3. `docs/architecture/ARCHITECTURE.md` plus relevant ADRs.
4. `docs/framework/FRAMEWORK_GUIDE.md` and `docs/framework/TUNING_LOOP.md`.
5. `docs/engineering/CODING_STANDARDS.md`, `SECURITY.md`, `TESTING_STRATEGY.md`, `QUALITY_GATES.md`.
6. Affected `docs/contracts/` and `docs/features/<feature>/` artifacts.
7. Latest applicable entries in `docs/engineering/ITERATION_LOG.md`, if present.

## Non-negotiable engineering rules
- Inspect before editing. Do not assume scaffold TODOs describe implemented features.
- For nontrivial work: clarify requirements -> map affected modules -> evaluate risks -> write a small plan -> change -> test -> review -> document.
- Honor architectural boundaries. Prefer established patterns over additional abstractions.
- No unapproved external dependency, schema change, contract break, or auth bypass.
- Never print, commit, or transmit secrets, tokens, personal information, or private database dumps.
- Do not manipulate production data, delete records, run destructive migrations, or deploy without explicit user approval.
- Preserve unrelated user changes and repository conventions. Do not rewrite a project to match this blueprint.
- Prefer reversible changes; provide rollback guidance for risky operations.
- Document ADRs for significant technical decisions, including alternatives and consequences.
- If a document conflicts with executable code, report the discrepancy and investigate; do not silently pick one.
- Never claim tests, security reviews, benchmarks, or deployments passed if they were not performed.

## Feature development loop (no external toolkit)
For a meaningful feature, maintain:
- `docs/features/<feature>/spec.md`: expected behavior, business rules, acceptance criteria, edge cases.
- `docs/features/<feature>/plan.md`: design, impacted files, data/API changes, test plan, rollback.
- `docs/features/<feature>/tasks.md`: incremental tasks with evidence of completion.
Do not treat checkboxes or plan text as evidence that implementation exists.

## Tool-agnostic context and agent switching
- `AGENTS.md` is the canonical, versioned engineering policy for **all** AI tools. Tool-specific instructions are small adapters and must not contradict it.
- Read `docs/engineering/AI_TOOLS.md` for Claude Code, Codex, Cursor, Copilot, Gemini, Windsurf, Cline, Roo Code, Continue, Aider, OpenCode, or other tools.
- Do not assume another agent's chat history, private memory, approvals, tests, or unstaged work is available. Recover factual state from source, Git, feature documents, ADRs, and the iteration log.
- If handoff context is missing, label it UNKNOWN and request approval before risky actions; do not invent prior decisions.
- Never copy secrets or proprietary code into an unapproved AI service.

## Safe Blueprint updates
- The source of truth for this repository's injection state is `.engineering/blueprint-manifest.json`.
- Use `npx create-engineering-blueprint@latest update --target .` to preview changes; `--apply` only after review.
- Never delete the manifest to bypass conflicts or force replace an edited document.
- Review `.engineering/updates/<version>/*.incoming` proposals before manually merging changes; do not treat proposals as applied policies.
- Consult `docs/engineering/BLUEPRINT_UPDATES.md` and preserve local project decisions during upgrades.

## Impact, releases and incident safety
- For risky changes, use `docs/engineering/CHANGE_IMPACT.md`; verify affected auth, APIs, migrations and reliability.
- For production releases and incidents, follow reviewed `docs/operations/RELEASE_CHECKLIST.md` and `INCIDENT_RESPONSE.md`.
- Hand off evidence between agents using `docs/engineering/AI_HANDOFF_TEMPLATE.md`.

## Definition of done
- Requirements and acceptance criteria met; known assumptions explicitly recorded.
- Relevant unit/integration/UI tests and static checks performed; result reported.
- Security and authorization implications reviewed; relevant negative cases covered.
- API/database compatibility checked and migrations documented if applicable.
- Docs updated when behavior, architecture or operational procedures changed.
- No unexplained technical debt, flaky tests, or hidden breaking changes.

## Completion response
Summarize files changed, intended behavior, tests actually run + result, decisions, risks, unresolved items, and any required human approval. For architecture or performance improvements, include comparison evidence.
