# Dependency and Module Boundary Rules

**Status: DRAFT**. Confirm actual module structure in source before treating these rules as policy.

## Boundaries
| Component / package | Owns | Allowed inbound dependencies | Allowed outbound dependencies | Forbidden couplings |
|---|---|---|---|---|
| TODO | TODO | TODO | TODO | TODO |

## Requirements
- Keep domain rules independent from transport/storage framework details where compatible with the architecture.
- Define a stable API between independently deployed services; do not bypass through shared mutable tables.
- Keep dependency direction explicit; detect cycles in CI where a suitable tool exists.
- No infrastructure credential or private key in frontend builds, client apps, or version control.

## Reviews before cross-boundary changes
- [ ] Identify all callers, contracts, and owners
- [ ] Evaluate backward compatibility and deployment sequence
- [ ] Update diagrams, API/event schemas and ADR if the boundary changes
- [ ] Add integration/contract tests for the new behavior
