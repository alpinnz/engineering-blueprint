# ADR Example 0002: Evaluate persistence

**Status:** Example only — NOT adopted by this project.

## Context
The persistence requirements are not yet established.

## Options
- Relational database for structured transactions and constraints.
- Document/other storage if access patterns, operational requirements and integrity needs justify it.
- No persistence if the application does not own stored data.

## Decision
Pending real requirements; do not create databases merely because the template mentions them.

## Consequences
Document data model, migrations, backup, ownership, retention, and encryption where applicable.
