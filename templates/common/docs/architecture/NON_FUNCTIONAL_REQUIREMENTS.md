# Nonfunctional Requirements (NFR)

**Status:** DRAFT — targets and measurement sources require owner approval.

| Quality attribute | SLI / measurement | Target / budget | Observability source | Owner |
|---|---|---|---|---|
| Latency | p95 endpoint or interaction | TODO | TODO | TODO |
| Throughput | Requests / events per second | TODO | TODO | TODO |
| Availability | Successful service time | TODO | TODO | TODO |
| Recovery | RTO / RPO | TODO | TODO | TODO |
| Data correctness | Invariants/consistency | TODO | TODO | TODO |
| Client size | Download/build size | TODO / N/A | TODO | TODO |
| Accessibility | WCAG target or platform target | TODO / N/A | TODO | TODO |
| Security | Approved control evidence | TODO | TODO | TODO |

## Capacity and scaling assumptions
List traffic shape, peak-to-average ratio, tenant isolation, data growth, bottlenecks and cost budget using evidence. Differentiate measured values from goals.

## Load and resilience testing
Define workloads, fixtures, acceptance thresholds, failure injection and retention of benchmark evidence. No performance claim without a baseline and reproducible conditions.

## Trade-offs and limitations
Document whether scaling, latency, consistency, cost and developer effort compete. Capture consequential decisions in ADRs.
