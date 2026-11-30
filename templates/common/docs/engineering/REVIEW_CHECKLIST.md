# Engineering Review Checklist

## Requirements and compatibility
- [ ] Scope matches approved requirements and acceptance criteria.
- [ ] Existing consumers, persisted data and error behavior remain compatible or are explicitly migrated.
- [ ] Input validation, access control and cross-tenant boundaries reviewed.

## Design and implementation
- [ ] New code follows module boundaries and framework-specific guidelines.
- [ ] Logic is simple, cohesive and without premature abstraction.
- [ ] Error handling, cancellation/timeouts, retries and idempotency reviewed where applicable.

## Evidence
- [ ] Relevant tests/static checks actually executed with results documented.
- [ ] Negative cases tested; regressions covered.
- [ ] Performance baseline and measurements added if performance is claimed.

## Delivery
- [ ] Deployment, feature flags, config, monitoring and rollback are documented.
- [ ] ADR/architecture/API/DB documentation updated for meaningful changes.
- [ ] Team owners approved sensitive decisions.
