# Observability & Service Health

**Status:** DRAFT / to be integrated with actual instrumentation.

## Golden signals
- Latency and request/journey duration, with percentiles as appropriate.
- Traffic and throughput by route or user workflow where safe.
- Errors by class, rate and user impact.
- Saturation (CPU/memory, connection pools, queue depth, event loop, UI frame jank) as relevant.

## Structured logging
Prefer timestamp, severity, service/version, request/trace ID, operation and sanitized error code. No passwords, tokens, raw PII or confidential payload dumps.

## Metrics and tracing
Specify ownership of metrics, trace propagation, sampling, storage costs, actionable dashboards and retention. Don't assume tracing infrastructure exists.

## Alerting and on-call
Link alerts to user impact and a runbook. Establish SLO-based thresholds and response ownership. Avoid noisy alerts without actionable remediation.

## Release verification
Compare metrics before/after release, watch key routes and failures, and record rollback triggers. For Flutter/UI measure error and frame performance on target devices.
