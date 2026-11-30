# Express Framework Tuning Loop

## Focused loop
1. Profile one route or failure path with reproducible request shape and data size.
2. Establish baseline p95 latency, event-loop delay, error rate or memory (if measurable).
3. Isolate request validation, storage, async error handling or middleware bottleneck.
4. Make a small change and add HTTP contract + negative tests.
5. Run available lint/typecheck/test/build scripts; compare behavior and performance metrics.
6. Review authz, header/session config, timeouts, proxy trust and schema compatibility; record outcome.

## Automatic checks (if script exists)
- `{{PACKAGE_MANAGER}} run lint`
- `{{PACKAGE_MANAGER}} run typecheck`
- `{{PACKAGE_MANAGER}} run test`
- `{{PACKAGE_MANAGER}} run build`

Do not auto-run load tests against real production endpoints. Audit query plans, connection limits, cross-tenant filtering and API consumers before optimizations.
