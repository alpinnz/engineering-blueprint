# Other / Custom Framework Tuning Loop

## Objective
Improve **one measured outcome** per iteration while preserving behavior and system boundaries.

1. **Inspect**: relevant code, runtime version, dependencies, feature docs and existing tests.
2. **Baseline**: choose a reproducible metric or failing test; record date, environment and command.
3. **Plan**: compare small solutions, side effects, migration requirements and rollback.
4. **Implement**: keep focused reviewable changes, preserving unrelated code.
5. **Validate**: run relevant available checks; distinguish PASS, FAIL, SKIPPED and NOT RUN.
6. **Review**: verify business behavior, permissions, compatibility and performance regressions.
7. **Record**: add evidence to `docs/engineering/ITERATION_LOG.md`, update ADRs if needed.
8. **Repeat**: prioritize the next highest risk or measurable improvement, not arbitrary style churn.

## Other / Custom Framework-specific focus
- **Architecture:** Map the real runtime, modules, data flows, dependencies, architectural constraints and team conventions.
- **Quality:** Identify available toolchain, scripts, unit/integration tests, linters and definition of done.
- **Security:** Document authentication, authorization, trust boundaries, secrets, data classification and threat model.
- **Performance:** Measure appropriate service or application metrics; never invent a benchmark.

## Suggested CLI
```sh
npx create-engineering-blueprint@latest tune --target . --focus quality
# Run ONLY after reviewing project scripts and tool availability:
npx create-engineering-blueprint@latest tune --target . --focus quality --execute --record
```

> The CLI does **not** autonomously edit app source, replace code review, or assert a check passed without execution.
