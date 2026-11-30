# Event and Message Contracts

**Status: DRAFT**. Only use if the project publishes/consumes asynchronous messages.

## Event catalog
| Event | Publisher | Subscribers | Delivery | Schema | Version | Idempotency key |
|---|---|---|---|---|---|---|
| TODO | TODO | TODO | TODO | TODO | TODO | TODO |

## Design requirements
- Use explicit event names and versioned schemas; identify PII and retention rules.
- Document ordering assumptions, at-least-once delivery, duplicate handling and dead-letter policy.
- Keep consumers resilient to additive fields; coordinate removals with migration plans.
- Avoid publishing sensitive values or secrets in message headers/payloads.

## Contract test evidence
- Producer validation: TODO
- Consumer compatibility: TODO
- Failure/retry test cases: TODO
- Ownership and change approval: TODO
