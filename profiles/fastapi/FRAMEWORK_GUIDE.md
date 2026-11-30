# FastAPI Engineering Guide — {{PROJECT_NAME}}

## Context verification
Confirm Python, FastAPI, Pydantic versions, dependency manager, async/sync drivers and ASGI server. Do not assume SQLAlchemy or a database exists.

## Architecture
- Keep routers focused on HTTP concerns; put rules in coherent services/domain modules where appropriate.
- Use typed request/response schemas and explicit error semantics.
- Manage request-scoped dependencies and database sessions safely; avoid resource leaks.
- Validate config at startup and separate environment-specific secrets.

## Security and reliability
- Enforce authorization per resource rather than relying on declarative auth alone.
- Review CORS origins, input bounds, sensitive error details, query parameterization, upload limits and PII logging.
- Be aware of blocking synchronous I/O in async routes, background task lifetime and cancellation.

## Tests
- Unit tests for business logic; API integration tests with TestClient or async client according to actual stack.
- Test dependency overrides, negative auth, validation and transaction consistency.
- Use existing pytest/ruff/mypy scripts/config; the blueprint does not install tooling.
