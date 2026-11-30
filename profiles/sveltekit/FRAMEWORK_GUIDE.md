# SvelteKit Engineering Guide

> Framework profile `sveltekit` for {{PROJECT_NAME}}. **Template only**; reconcile with actual source and selected versions before adopting rules.

## 1. First inspection
- Identify the application version, runtime/SDK, dependency/lock file and existing architecture.
- Inspect current modules, naming, tests, errors, logging and deployment before changing behavior.
- Do not assume the project uses every optional library or architecture pattern.

## 2. Architecture and boundaries
- Review server-only modules, load functions, actions, endpoint boundaries and cache decisions.
- Define input, domain, persistence, external service and presentation boundaries appropriate to this project.
- Avoid circular dependencies, accidental global state and unreviewed infrastructure coupling.

## 3. Code quality and testing
- Test route loaders, form actions, error cases and server/client state separation.
- Prefer small behavior-oriented tests, explicit error handling and predictable concurrency/state.
- Check the real scripts/commands first; do not claim missing tooling passed.

## 4. Security and data handling
- Audit server-only secrets, load data exposure, CSRF, permissions and untrusted HTML.
- Keep secrets out of clients, Git, logs and AI prompts. Authorize on trusted server boundaries.
- Treat database migrations, destructive work and external integrations as change-managed.

## 5. Performance and reliability
- Profile SSR payload, hydration, route load, bundling and cache behavior.
- Baseline before optimization; record measurements and regressions with reproducible conditions.
- Document timeout, retry, cancel, shutdown and recovery behavior when relevant.

## 6. Senior engineering handoff
- Reference the current PRD, architecture, ADRs and feature spec/plan/tasks.
- Finish with files changed, checks actually run, risks, assumptions and rollback guidance.
- Record verified findings in the iteration log; never invent another AI agent's chat context.
