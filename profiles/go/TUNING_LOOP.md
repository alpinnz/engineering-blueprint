# Go Framework Tuning Loop

## Focused loop
1. Inspect impacted package APIs, call graphs, error paths, allocations and concurrent accesses.
2. Reproduce behavior in a test or benchmark; capture baseline `go test`/benchmark results.
3. Plan small change (API stability, cancellation, latency, correctness).
4. Implement and document any new contracts/ADR decisions.
5. Run `go test ./...` and `go vet ./...`; for concurrency use `go test -race ./...` when supported.
6. If performance claim: compare `go test -bench` / `benchstat` and CPU/memory profiles in comparable environments.
7. Record findings and next improvement, then repeat only when measurable benefit remains.

## Default checks
- `go test ./...`
- `go vet ./...`

## Review risks
- Goroutine leaks, context deadlines, database locks, serialization compatibility, pointer/copy semantics, error wrapping and resource cleanup.
- `go fmt` changes code; the injector never runs a formatting command automatically.

`npx create-engineering-blueprint@latest tune --target PROJECT --focus reliability --execute --record` performs verification only; it does not rewrite Go code.
