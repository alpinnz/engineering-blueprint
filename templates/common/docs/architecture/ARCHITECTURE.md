# Software Architecture — {{PROJECT_NAME}}

**Status:** DRAFT; verify all topology and layers against implementation.  
**Framework:** {{FRAMEWORK}}

## 1. Architecture overview
- Business purpose and primary actors: TODO
- System type (web, API, mobile, service, library): TODO
- Architecture style **observed** in code: TODO (do not prescribe Clean Architecture automatically)
- Repository and module ownership: TODO

## 2. Goals and quality attributes
- Maintainability / delivery speed: TODO
- Performance budget and load profile: link `NON_FUNCTIONAL_REQUIREMENTS.md`
- Availability / recoverability: TODO
- Security and compliance: link `../engineering/SECURITY.md`

## 3. Technology stack — verify from manifests
| Component | Actual technology/version | Why | Owner |
|---|---|---|---|
| Application | {{FRAMEWORK}} (version TODO) | TODO | TODO |
| Data store | TODO / not applicable | TODO | TODO |
| Hosting/runtime | TODO | TODO | TODO |
| Authentication | TODO | TODO | TODO |

## 4. C4 Level 1: System context
Document users, external services, trust boundaries, and external data sources. See `diagrams/system-context.mmd`; replace sample placeholders before approval.

## 5. C4 Level 2: Containers
Document separately deployed or executed elements (browser/mobile app, API, worker, database, gateway), protocols, data ownership, and environment boundaries. Do **not** assume every box is a microservice.

## 6. C4 Level 3: Components
For each significant executable/container, document modules and direction of dependencies; include a precise import boundary when practical.

## 7. Data architecture
- Authoritative sources; writes/transactions and consistency model: TODO
- Data retention, encryption, migration and backup: TODO
- Schema ownership: `../contracts/DATABASE.md`

## 8. API and integration contracts
- Sync/async communication, retries, timeout and idempotency: TODO
- Error semantics, versioning and compatibility: `../contracts/API_CONTRACT.md`
- Ownership and external dependencies: TODO

## 9. Security architecture
Trust boundaries, identity, authorization enforcement points, secret sources, sensitive information flows, threat model. Link `../engineering/THREAT_MODEL.md`.

## 10. Deployment topology
Development vs staging vs production, infrastructure provisioning, network/ingress, configuration, release and rollback. Link `../operations/DEPLOYMENT.md`.

## 11. Reliability and observability
Expected failure modes, health endpoints, useful logs/metrics/traces, runbook/alerts and recovery. Link `../operations/OBSERVABILITY.md`.

## 12. Architectural constraints
- **Observed dependency rules:** TODO — verify actual imports.
- **Forbidden dependencies:** TODO — must be approved, not invented.
- **Compatibility requirements:** TODO — APIs, old clients, migrations.
- **Cross-cutting standards:** error handling, logging, localization, security.

## 13. Decisions and trade-offs
- See `decisions/README.md`. Record alternatives, evaluation criteria, status and consequences.
- Document unverified assumptions as open questions, not architectural facts.

## 14. Architecture validation
- Import boundary checks: TODO
- API contract checks: TODO
- Migration and backward compatibility checks: TODO
- Threat-model review and recovery drill: TODO
