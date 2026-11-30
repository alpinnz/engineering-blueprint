# Development Workflow — Architecture-first, Toolkit-free

The workflow is independent of any external generator or spec kit.

## 0. Baseline
Read `AGENTS.md`, affected source/tests, relevant docs and existing ADRs. Run available tests before changes when feasible and record existing failures.

## 1. Clarify scope
Create or update `docs/features/<slug>/spec.md`: business goal, actors, requirements, explicit non-goals, data and permission rules, acceptance criteria, negative/edge cases.

## 2. Engineering design
Maintain `plan.md`: impacted modules and code locations, architecture constraints, API/schema changes, security and privacy risks, dependencies, incremental approach, test plan, rollback and necessary approvals.

## 3. Break down and implement
Maintain `tasks.md` with small, independent and verifiable changes. Prefer testable vertical slices; don't claim implemented from checked boxes alone.

## 4. Validate
Run applicable lint, type checks, tests and builds with exact commands and evidence. Check API/schema backward compatibility, authorization and negative paths; assess NFRs when relevant.

## 5. Review and merge
Use `REVIEW_CHECKLIST.md`, get owner approval for significant architecture/security/migration changes, prepare rollback and update documentation in the same PR.

## 6. Framework-aware tuning loop
Choose one measurable improvement and follow `../framework/TUNING_LOOP.md`. Preserve actual commands/results and unresolved issues in `ITERATION_LOG.md`; avoid endless refactoring without a measurable objective.

## Working agreement
Branch/commit/review policies are team-specific. Use existing team instructions rather than treating this scaffold as a mandate.
