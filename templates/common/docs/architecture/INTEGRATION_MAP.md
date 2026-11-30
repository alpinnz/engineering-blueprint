# External and Internal Integration Map

**Status: DRAFT**. Map actual dependencies; the examples below do not assert services are running.

| Consumer | Provider | Purpose | Protocol / contract | Auth | Timeout / retry | Owner |
|---|---|---|---|---|---|---|
| TODO | TODO | TODO | TODO | TODO | TODO | TODO |

## Data flow and trust
- Identify each inbound ingress, identity boundary, data classification and encryption requirement.
- Identify sync vs async communication and the systems of record.
- Document partial failures, duplicate events, idempotency and eventual consistency.
- Draw a Mermaid/C4 diagram in `diagrams/` and link it here after verification.

## Integration change procedure
1. Verify contract version and deployment owners.
2. Establish compatibility and rollout/rollback behavior.
3. Test failures (timeout, 4xx/5xx, retry and malformed payload).
4. Update incident runbooks and observability signals.
