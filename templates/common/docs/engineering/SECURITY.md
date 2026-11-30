# Security Engineering Policy

**Status:** Baseline controls. Apply proportionately to the actual risk model.

## Identity and access
- Verify identity server-side where applicable; enforce authorization at the resource/action boundary.
- Default deny; apply least privilege and tenant scoping.
- Do not assume UI checks are security boundaries.
- Rotate/revoke credentials, and ensure secure session/token lifecycle.

## Input and output protection
- Validate untrusted inputs at relevant boundaries; use parameterized queries.
- Apply context-appropriate encoding and content-security controls.
- Limit upload types/sizes and protect file paths against traversal and dangerous execution.
- Use bounded timeouts, request limits and rate controls at applicable network surfaces.

## Secrets and data
- No secrets or real tokens in source, documentation, test output or chat prompts.
- Use secret manager/environment configuration with least privilege and separate non-production credentials.
- Classify personal/confidential data; minimize collection, logs and retention.
- Encrypt transport; protect at-rest data according to approved requirements.

## Dependency / supply-chain controls
- Review updates and package provenance, scan dependencies, pin where appropriate.
- Protect CI credentials and restrict build permissions.
- Never disable security mechanisms just to make tests pass.

## Security review triggers
Authentication, authorization, payments, PII, new external integrations, public endpoints, schema migrations, file uploads, multi-tenancy, crypto or dependency replacement.

## Incident response
See `../operations/RUNBOOK.md`. Escalate suspected leakage or compromise; avoid performing destructive cleanup before preserving evidence and coordinating with owners.

## Standards
Use OWASP ASVS / mobile requirements where appropriate and document version/control applicability; the name of a standard alone does not establish compliance.
