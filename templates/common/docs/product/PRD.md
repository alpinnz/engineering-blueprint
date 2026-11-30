# Product Requirements Document (PRD)

**Status:** DRAFT  
**Project:** {{PROJECT_NAME}}

## Business context
- Problem and target outcomes: TODO
- Audience and user roles: TODO
- Preconditions and dependencies: TODO

## Requirements register
| ID | Requirement / user story | Priority | Acceptance criteria | Owner | Status |
|---|---|---|---|---|---|
| FR-001 | TODO | P1 | Given/When/Then TODO | TODO | Draft |

## Business rules & invariants
List rules that must hold across UI, API, data stores, background jobs and imports. Express numerical/financial rules precisely (rounding, currency, timezone, tax, ledger consistency) if applicable.

## Nonfunctional requirements
Link to `../architecture/NON_FUNCTIONAL_REQUIREMENTS.md` rather than duplicating SLOs here.

## Failure and edge cases
- Permission denied, expired sessions, invalid input and concurrent writes.
- Duplicate requests, partial failures, retries, offline or network errors where relevant.
- Localization, accessibility and empty/error states.

## Scope controls
- Out of scope: TODO
- Dependency/approval risks: TODO
- Definition of acceptance: linked tests and explicit owner sign-off.

## Open questions and change log
| Date | Question / change | Owner | Resolution |
|---|---|---|---|
| {{DATE}} | Initial scaffold | TBD | Pending |
