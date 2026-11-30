# Data Model and Database Contract

**Status:** DRAFT. Do not assume this project owns a database.

## Ownership and persistence
- Database and version: TODO / N/A
- Responsible module/service: TODO / N/A
- Storage purpose and access patterns: TODO / N/A
- Multi-tenant and data isolation requirements: TODO / N/A

## Schema inventory
| Entity/table | Key | Constraints | Owner | Sensitive data | Retention |
|---|---|---|---|---|---|
| TODO / N/A | TODO | TODO | TODO | TODO | TODO |

## Consistency and business invariants
Document transactions, referential integrity, immutable records, audit trails, concurrency handling, isolation requirements and precision. Never turn off audit/immutability safeguards for convenience.

## Migrations
- Use versioned forward migrations and testable rollback/forward-repair plans.
- Separate expand and contract for live client compatibility; test lock duration and data backfills.
- Never alter production schema without approved migration and backup/recovery readiness.

## Backups and deletion
Specify backup frequency, retention, restore drills, privacy deletion, audit needs and legal requirements, not just a cron script.

## Performance
Document query plans, indexes, pagination, caching, cardinality and measured bottlenecks; avoid speculative indexes.
