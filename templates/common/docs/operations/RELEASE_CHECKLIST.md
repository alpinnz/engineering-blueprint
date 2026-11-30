# Release Readiness Checklist

**Status: DRAFT**. Copy for each release; use actual CI/build artifacts and named approvals.

## Pre-release
- [ ] Requirements, acceptance criteria and release scope confirmed
- [ ] Relevant CI checks executed and PASS (links/commit documented)
- [ ] API/data/event compatibility and migrations reviewed
- [ ] Authorization, sensitive data and dependency changes reviewed
- [ ] Performance/reliability baseline and expected impact reviewed
- [ ] Observability, runbooks, alerts and owner rotation confirmed
- [ ] Backups/recovery and rollback plan applicable and tested
- [ ] Staging smoke test and feature flags validated
- [ ] Stakeholder sign-off recorded when required

## Release record
- Revision / artifact digest: TODO
- Target environment and approved window: TODO
- Deployment owner / approver: TODO
- Rollout steps / flags: TODO
- Observed health metrics / smoke tests: TODO
- Incident and rollback contacts: TODO

## Post-release
- [ ] Validate user journeys, errors, latency and data reconciliation
- [ ] Confirm no unexpected permission/regression issues
- [ ] Update changelog, deployments and incident notes as appropriate
- [ ] Record outstanding risks and assigned follow-ups
