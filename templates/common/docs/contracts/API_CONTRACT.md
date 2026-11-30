# API & Integration Contract

**Status:** DRAFT — do not invent or deploy endpoints from this file.

## API ownership
- API provider and consumers: TODO / N/A
- Public/internal interface boundary: TODO
- Base URL, API versioning and deprecation policy: TODO
- Auth mechanisms and scope/role rules: TODO

## Endpoint registry
| Method | Path / event | Purpose | Auth scope | Request schema | Response schema | Owner |
|---|---|---|---|---|---|---|
| TODO | TODO | TODO | TODO | TODO | TODO | TODO |

## Contract rules
- Define precise validation including unknown fields, null vs omitted, timezone, numeric precision and pagination.
- Standardize errors, status codes, trace/correlation identifiers and retry safety.
- Specify idempotency for non-idempotent operations where needed.
- Document rate limits, timeouts, caching, API compatibility and client migration paths.
- For external events, document delivery guarantees, event IDs, replay and dead-letter policy.

## OpenAPI
`openapi.yaml` is **illustrative and contains no real paths**. Replace with accurate, validated API definitions. Generate/validate contracts in CI when suitable tooling is available.

## Change classification
- Additive: backward-compatible additions with verified consumer behavior.
- Breaking: removals, renames, changed required fields, changed semantics or narrowing authorization; requires explicit approval and migration plan.
