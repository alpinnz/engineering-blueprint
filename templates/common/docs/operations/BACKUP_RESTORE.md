# Backup and Recovery Plan

**Status: DRAFT**. Never assume backups are usable without restoration exercises.

## System inventory
| Dataset / service | Owner | Backup schedule | Retention | Encrypted? | Restore tested? |
|---|---|---|---|---|---|
| TODO | TODO | TODO | TODO | TODO | TODO |

## Recovery requirements
- Approved Recovery Point Objective (RPO): TODO
- Approved Recovery Time Objective (RTO): TODO
- Region/provider fault assumptions: TODO
- Identity and access requirements: TODO

## Restore rehearsal (non-production)
1. Confirm approved sanitized backup/sample and isolated destination.
2. Verify integrity and version compatibility before import.
3. Restore data and application dependencies using reviewed runbook commands.
4. Test schema, permissions, critical user journeys and reconciliation checks.
5. Record measured RPO/RTO, outcome, gaps and owners in a restricted operational report.

## Production guardrails
Do not paste credentials into tickets or AI agents. Do not run overwriting restore commands without explicit authorization, tested rollback and a maintenance procedure.
