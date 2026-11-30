# AI Prompts for Architecture-First Engineering

Use these as conversation prompts for Codex, Claude Code, Cursor or other coding agents. They are plain Markdown and do not need an external toolkit. Adjust the target scope; do not copy confidential source or secrets to an unauthorized AI tool.

## P1 — Repository onboarding / context reconstruction
> Inspect the repository manifests, source, tests and recent architectural decisions. Read `AGENTS.md` and relevant docs. Identify the actual framework/version, architecture, module boundaries, API/data stores, test commands, deployment clues and open risks. Distinguish VERIFIED findings with file paths from assumptions. Propose precise updates to stale/placeholder docs, but do not modify application code or production systems yet.

## P2 — New feature engineering plan
> Given the approved feature objective, inspect existing behavior and related PRD/domain/contracts. Create/update `docs/features/<slug>/spec.md` with acceptance criteria including failure/authorization cases. Then produce `plan.md` with impacted files, API/data compatibility, alternatives, risk, test strategy and rollback. Break down `tasks.md` into independently verifiable changes. Do not implement until required design approvals are satisfied.

## P3 — Safe implementation
> Work only on the approved plan and current task. Inspect affected code before edits. Preserve existing conventions, avoid unrelated refactors, add regression tests, run available checks, and report exact pass/fail/not-run results. Stop for human approval before dangerous or irreversible operations.

## P4 — Framework tuning iteration
> Read `docs/framework/FRAMEWORK_GUIDE.md`, `TUNING_LOOP.md`, and current `ITERATION_LOG.md`. Choose one measurable issue within [architecture|quality|security|performance|reliability|developer-experience]. Capture baseline and evidence, propose smallest change and test strategy, implement only when authorized, execute relevant checks and compare outcomes. Record next action without inventing benchmark results.

## P5 — Senior engineer code review
> Review this diff against `AGENTS.md`, architecture, framework guide, feature spec and security/testing policies. Report correctness bugs, architectural violations, security/data risks, missing negative tests, contract breaks and operational concerns. Order findings by severity, cite file paths and code locations, and distinguish confirmed evidence from potential issues. Do not invent a failing test.

## P6 — Session handoff / context durability
> Summarize current goal, approved decisions, code changed, exact tests and results, unresolved risks, next 3 concrete steps, and affected docs. Place durable decisions in the smallest appropriate versioned file (ADR/spec/architecture/iteration log) rather than relying only on chat history. Do not write secrets into the repository.

## P7 — Switch AI tools without losing engineering decisions
> I am continuing work in this repository with a different AI coding tool. Inspect `AGENTS.md`, `docs/README.md`, `docs/engineering/CONTEXT_RETENTION.md`, relevant feature spec/plan/tasks, the latest actual Git diff, and recent entries in `ITERATION_LOG.md`. State VERIFIED work, uncommitted work, UNKNOWNs and next tasks; do not assume prior chat history. Do not change code until you reconstruct the context and identify missing approvals.

## Recommended operating sequence
Onboard -> verify docs -> spec/plan/tasks -> small patch -> tests -> review -> measure -> record and repeat. For a one-line safe fix, use the minimal relevant portions rather than creating ceremonial documents.
