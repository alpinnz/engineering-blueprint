# Incident Response Playbook

**Status: DRAFT**. Not an approved operational runbook until tested and signed off by the system owner.

## Classification and escalation
| Severity | Impact | First responder | Escalation | Communications |
|---|---|---|---|---|
| TODO | TODO | TODO | TODO | TODO |

## Initial response
1. Identify user impact, affected services, start time and current deployments.
2. Stabilize systems; obtain authorization before destructive or data-sensitive actions.
3. Prefer reversible mitigations. Avoid untested production database modifications.
4. Capture sanitized evidence: trace IDs, redacted logs, metrics, change history.
5. Communicate status, owner and next checkpoint to stakeholders.

## Investigation
- Dashboards and alerts: TODO
- Health checks and dependency graph: TODO
- Rollback/feature flag paths: TODO
- Access controls and emergency approval: TODO

## Recovery and learning
- Verify key user flows, health metrics, data integrity and backlog drain.
- Record timeline, impact, root causes vs contributing factors and follow-up owners.
- Add regression tests and update monitoring, runbooks, architecture and ADRs.
