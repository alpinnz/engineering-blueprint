# Domain Model

**Status:** DRAFT. This is not an inferred database schema.

## Ubiquitous language
| Term | Definition | Business owner | Related entity |
|---|---|---|---|
| TODO | TODO | TODO | TODO |

## Bounded contexts / modules
List domain areas, their owners, public interfaces and invariants. Avoid mixing DTOs, persistence models and domain entities without explaining the boundary.

## Entities and value objects
- Entity identity, lifecycle and allowed transitions: TODO.
- Value objects, validation and canonical units/timezones: TODO.
- Business invariants that may not be bypassed by imports or admin endpoints: TODO.

## Domain events and workflows
Specify trigger, payload schema, delivery semantics, idempotency keys, retries and compensation when applicable.

## Cross-boundary constraints
Do not assume microservices, event-driven design, or DDD layers exist; establish them from evidence before committing to them.
