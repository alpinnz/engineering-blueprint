# Operational Runbook

**Status:** TEMPLATE ONLY. Never execute incident commands on production without approval and current verified runbook details.

## Incident details
- Service/environment: TODO
- Primary on-call and escalation: TODO
- Dashboard/log links: TODO
- Impact classification: TODO

## First-response procedure
1. Confirm affected service and user impact from trusted evidence.
2. Preserve relevant logs and incident timeline without exposing secrets.
3. Establish incident owner and escalation path.
4. Stop risky changes; decide whether rollback is safer than further rollout.
5. Communicate known impact, mitigation and next updates.

## Diagnosis
- Deployment/release changes and config drift: TODO
- Health, latency, error rates, resources and dependencies: TODO
- Data migrations, concurrency, queues and API integration: TODO

## Recovery
Document validated restart/rollback/restore procedures, authorized operators, backups and exact post-recovery integrity checks. Avoid destructive database operations.

## Post-incident
Timeline, root causes, contributing factors, detection gaps, customer impact, remediation owners, deadlines and regression tests.
