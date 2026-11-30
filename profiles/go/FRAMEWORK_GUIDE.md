# Go Engineering Guide — {{PROJECT_NAME}}

**Framework profile:** Go (language/runtime + actual HTTP framework if present). Verify `go.mod` and main packages.

## Package architecture
- Prefer simple package boundaries. A small project need not have complicated `internal/`, `pkg/`, `cmd/`, `domain/` hierarchies.
- `internal/` is useful for implementation that should not be imported by external modules; `cmd/` is helpful for multiple binaries, not mandatory.
- Define interfaces at the consuming boundary only when needed; avoid interfaces for every concrete type.
- Keep business rules independent from HTTP request parsing and storage mechanisms when practical.
- Propagate `context.Context` through requests and cancellation; avoid storing contexts in structs.
- Avoid package-global mutable dependencies unless deliberate and tested.

## Correctness and concurrency
- Return explicit errors and wrap with `%w` where callers need classification; do not swallow or panic on ordinary failures.
- Scope goroutines carefully; close resources and stop background workers cleanly.
- Use a single owner for closing channels; guard shared state; run race detector for concurrency-sensitive changes.
- Apply timeouts, request size bounds, idempotency, transactional integrity and concurrency handling on external boundaries.
- Use standard Go formatting and idioms rather than cross-language style conventions.

## Database and API
- Parameterize queries, validate inputs, bound reads and propagate cancellation.
- Keep migrations versioned and separate from runtime startup if deployment requires it.
- Respect storage/audit invariants, transactions and consistent error mapping.
- Version and test externally consumed HTTP/JSON contracts.

## Security / operations
- Use standard library cryptography or well-maintained packages; no hand-rolled auth or cryptography.
- Sanitize logs, restrict diagnostic endpoints, configure TLS correctly at the edge and handle graceful shutdown.

## Testing
- Table-driven unit tests, integration tests for real adapters and `httptest` for HTTP handlers when applicable.
- Use `go test ./...`, `go vet ./...`, add `go test -race ./...` for sensitive concurrent paths and microbenchmarks where measured.
- Avoid requiring a live production database to run tests.

## Project verification checklist
- [ ] Inspect `go.mod`, runtime Go version and observed router/ORM/database.
- [ ] Inspect package architecture and actual entry points.
- [ ] Inspect migration, auth/tenant scope, shutdown, concurrency, tests and deployment.
