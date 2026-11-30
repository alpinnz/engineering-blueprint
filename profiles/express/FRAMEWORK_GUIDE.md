# Express Engineering Guide — {{PROJECT_NAME}}

**Framework:** Express; inspect `package.json` for major version and middleware ecosystem.

## Architecture and routing
- Keep routes and middleware thin; isolate business rules and external adapters where complexity warrants it.
- Define HTTP boundary validation and consistent error mapping; never infer that a database schema alone validates incoming JSON.
- Keep side effects explicit and testable; avoid hidden configuration/global state.
- Maintain versioned API semantics and consistent pagination/error payloads.
- Preserve existing code style, JS/TS module system (ESM/CJS), runtime and container conventions.

## Security
- Validate untrusted input and redirects, use parameterized queries, safe file uploads and per-resource authorization.
- Use TLS at trusted ingress, configure `trust proxy` only for real proxy topology, use Helmet/security headers as appropriate.
- Apply appropriate CORS origins, cookie flags (`Secure`, `HttpOnly`, `SameSite`), CSRF protection where applicable, and rate limits.
- Avoid exposing stack traces or internal errors in production; sanitize logs and request metadata.
- Apply request/body size limits, timeouts, dependency review and secure session storage.

## Reliability
- Handle async errors reliably according to the **actual Express major version**; do not assume v4/v5 behaviors are identical.
- Monitor unhandled rejections, event-loop delay, connection pools and shutdown signals; close servers and external resources gracefully.
- Use idempotency for repeated writes where retries can occur; review transactions and duplicate submissions.

## Testing
- HTTP integration tests (e.g. Supertest if already present), unit tests for domain services, negative auth and schema cases.
- Test middleware ordering, invalid payloads, failure propagation, connection handling and migration compatibility.

## Project verification checklist
- [ ] Inspect Express major version, Node runtime and package manager.
- [ ] Map route table, auth middleware, storage adapters, startup/config validation and error handler.
- [ ] Confirm actual scripts, test runner and deployment flags.
