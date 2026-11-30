# Engineering Knowledge Base

**Project:** {{PROJECT_NAME}}  
**Runtime profile:** {{FRAMEWORK}}

Documentation is versioned with code. Source and tests remain the implementation evidence; these scaffold files contain `TODO` until verified.

## Find information quickly
| Question | Authoritative document |
|---|---|
| What and why are we building? | `product/PROJECT_OVERVIEW.md`, `product/PRD.md` |
| What is the product vocabulary and invariant? | `product/DOMAIN_MODEL.md` |
| What communicates with what? | `architecture/ARCHITECTURE.md`, `architecture/diagrams/` |
| Why was a design chosen? | `architecture/decisions/` (ADRs), `architecture/DEPENDENCY_RULES.md` |
| What external services and events are involved? | `architecture/INTEGRATION_MAP.md`, `contracts/EVENT_CONTRACT.md` |
| How should code be written? | `engineering/CODING_STANDARDS.md`, `framework/FRAMEWORK_GUIDE.md` |
| What should be tested? | `engineering/TESTING_STRATEGY.md`, `engineering/QUALITY_GATES.md` |
| What are security rules? | `engineering/SECURITY.md`, `engineering/THREAT_MODEL.md` |
| What does this API store/expose? | `contracts/API_CONTRACT.md`, `contracts/DATABASE.md`, `contracts/openapi.yaml` |
| How is it operated? | `operations/DEPLOYMENT.md`, `operations/RUNBOOK.md`, `operations/OBSERVABILITY.md`, `operations/BACKUP_RESTORE.md` |
| Which AI tool reads these rules? | `engineering/AI_TOOLS.md`, root `AGENTS.md` and tool adapters |
| How do we preserve context while switching tools? | `engineering/CONTEXT_RETENTION.md`, `engineering/AI_HANDOFF_TEMPLATE.md`, `engineering/AI_PROMPTS.md` |
| How do we build a feature? | `features/_template/{spec,plan,tasks}.md`, `engineering/CHANGE_IMPACT.md` |
| How is this Blueprint kept current? | `engineering/BLUEPRINT_UPDATES.md`, `.engineering/blueprint-manifest.json` |
| How do we tune framework-specific quality? | `framework/TUNING_LOOP.md`, `engineering/ITERATION_LOG.md` |

## Knowledge ownership
- Requirements: product owner and feature stakeholders.
- Architecture, contracts, ADR: owning engineers / tech lead.
- Security and runbooks: engineering plus security/operations owners.
- Feature specs and tests: feature implementation team.
- Each changed behavior should update the closest relevant document in the same pull request.

## Context priority for AI agents
Task-related code and tests -> relevant feature spec -> architecture and contracts -> framework guardrails -> historical ADRs -> general guides. Avoid loading every document for a minor fix; read narrowly, then expand where needed.

## Truthfulness labels
- **VERIFIED**: validated against code, tests, runtime, or an approved owner decision.
- **DRAFT/TODO**: proposed scaffold or unresolved assumption.
- **DEPRECATED**: no longer the current source of truth; link to replacement.

No external spec-generation toolkit is required.
