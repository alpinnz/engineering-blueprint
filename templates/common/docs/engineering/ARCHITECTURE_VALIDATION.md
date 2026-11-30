# Architecture Drift & Boundary Validation

## Why
An architecture document is only useful when it matches implementation. Significant drift must be detected before an AI agent relies on a stale model.

## Review routine
1. Compare diagrams with actual packages, routes, data stores, queues and deployment units.
2. Confirm ownership and allowed dependency directions from imports/code, not from folder names alone.
3. Compare API schemas with tests/runtime behavior and migration history.
4. Find hidden coupling, cycles, cross-feature writes and new external dependencies.
5. Compare operational topology and secret handling with deployment configuration.
6. Record discrepancy and owner; fix docs or implementation via approved change, not silent rewriting.

## Automation candidates (project-specific)
- Static import boundary checks for frontend/backend modules.
- OpenAPI validation and contract diff on pull requests.
- Database migration validation on a disposable database.
- Dependency cycle detection, vulnerability and secret scanning.
- Diagram generation/checks from deployment manifests where maintainable.

## Governance
A changed boundary, storage ownership, external integration or public contract needs review, documented trade-offs (ADR when significant), verification and rollback. No automated "green check" substitutes for correctness/architecture review.
