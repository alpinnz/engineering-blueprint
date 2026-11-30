# Coding Standards — {{FRAMEWORK}}

**Status:** Baseline guidance; adapt to existing lint and formatter configuration.

## Design principles
- Correctness, simplicity, readability, explicit ownership and small changes first.
- Minimize the public API surface and avoid speculative abstraction.
- Follow project-established patterns when consistent with architecture and security goals.
- Separate UI/transport/persistence concerns when the design requires it; avoid artificial layers in tiny modules.
- Name things by domain meaning; use types and constraints to encode invariants.

## Code organization
- One module or package should have a clear responsibility.
- Avoid cycles, deep cross-feature imports, hidden global mutable state and hard-coded environment settings.
- Keep configuration explicit and validate it at process startup where applicable.
- Keep errors structured and actionable; preserve causes and scrub secrets/PII.
- Make time, locale, currency, precision and nullability explicit where business correctness depends on them.

## Dependencies and upgrades
- Use the existing package manager and lockfile.
- Check maintenance, license, attack surface and transitive dependencies before adding a package.
- Pin and audit dependencies using existing project policies; avoid automated major upgrades in unrelated PRs.

## Logging and observability
- Structured logs where available; correlation IDs for cross-process requests.
- Use severity consistently; no secrets, credentials, session tokens or private payloads.
- Expose actionable errors to users without exposing internal stacks.

## Code reviews and refactoring
- Review public contracts, failure paths, concurrency, testability, rollback and migration constraints.
- Prefer characterization tests before refactoring risky legacy code.
- Do not combine broad stylistic rewrites with behavioral fixes.

## Framework-specific addendum
See `../framework/FRAMEWORK_GUIDE.md`. Its rules must be reconciled with existing real code, not assumed.
