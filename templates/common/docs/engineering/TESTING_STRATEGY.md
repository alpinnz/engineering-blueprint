# Testing Strategy

**Status:** Initial quality policy, not evidence that tests exist.

## Test pyramid and ownership
- **Unit:** deterministic domain rules, transformations, boundary handling and error paths.
- **Integration:** database, HTTP, broker, file system and third-party boundaries using safe test fixtures.
- **Contract:** request/response, schemas and compatibility for consumers/providers.
- **End-to-end:** critical user journeys; minimize fragile selectors and external dependencies.
- **Nonfunctional:** accessibility, security, performance and resilience tests according to risk.

## What requires test updates
New behavior, modified validation, fixed regressions, permission changes, compatibility changes, retries, concurrency or persistence updates. For a bug fix, reproduce the bug with a failing test first when practical.

## Quality gates
- Formatter/lint and available static analysis.
- Type checks where applicable.
- Relevant tests execute and pass, or blockers documented precisely.
- Negative and authorization scenarios covered for sensitive changes.
- No silencing/skipping failing tests merely to reach green.

## Test data safety
Use synthetic fixtures and segregated databases. Never exercise destructive tests against production or use real confidential customer records.

## Evidence in PRs
Record command, environment, exit status, test suite and any exceptions. Distinguish **NOT RUN**, **SKIPPED**, **FAILED**, and **PASSED**.

## Framework-specific commands
See `../framework/TUNING_LOOP.md`; the blueprint CLI only runs checks that it can detect. Missing check scripts are a warning, not a pass.
