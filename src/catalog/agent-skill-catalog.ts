export const SKILLS: Record<string, { description: string; body: string }> = {
  'architecture-review': {
    description: 'Review architecture decisions and dependency boundaries.',
    body: 'Read the project instructions and relevant rules. Inspect existing boundaries and callers, identify concrete risks, then recommend the smallest robust change. Do not introduce patterns without a concrete need.',
  },
  'code-review': {
    description: 'Review changes for correctness, security, and maintainability.',
    body: 'Inspect the actual diff and relevant callers. Check correctness, failure paths, authorization, input validation, reliability, tests, and maintainability. Report only actionable findings, ordered by severity, with file references.',
  },
  'security-review': {
    description: 'Review trust boundaries and security risks.',
    body: 'Treat external input as untrusted. Inspect authentication and authorization, validation, output encoding, secrets, unsafe execution, and dependency boundaries. Separate confirmed findings from questions that need evidence.',
  },
  'testing-strategy': {
    description: 'Choose appropriate behavior checks from the repository toolchain.',
    body: 'Inspect existing test runners, scripts, and coverage boundaries. Select the narrowest useful checks for business behavior, regressions, edge cases, and integration contracts. Do not invent commands or test results; if no test suite exists, report that and use other configured validation.',
  },
  'code-style': {
    description: 'Apply the repository code style and naming conventions.',
    body: 'Inspect nearby files and existing formatter, linter, and compiler configuration first. Follow the clean-code and naming rules plus the selected framework guidance. Keep formatting changes scoped, do not add tooling without a concrete need, and do not reformat unrelated files.',
  },
  'repository-discovery': {
    description:
      'Discover the repository, provider, stack, conventions, and available checks before acting.',
    body: 'Inspect repository instructions, the working tree, project manifests, representative source files, and configured checks. Identify the actual Git provider from remotes only when remote work matters. Record confirmed framework, language, runtime, build, test, lint, deployment, and package ownership; mark unknowns instead of guessing.',
  },
  'implementation-planning': {
    description: 'Turn a development request into a small, verifiable implementation plan.',
    body: 'Clarify the user-visible outcome, inspect current behavior and callers, and split work into the smallest independently useful vertical slices. Include contracts, failure states, accessibility or security boundaries where relevant, and repository-configured verification.',
  },
  'feature-slicing': {
    description: 'Break product requirements or visual designs into coherent, shippable slices.',
    body: 'Map user journeys, states, design references, data dependencies, and acceptance conditions. Slice by usable behavior rather than technical layer. Keep visual implementation aligned with the supplied design system and verify loading, empty, error, responsive, and accessible states.',
  },
  'frontend-engineering': {
    description: 'Build maintainable web interfaces from the existing stack and design system.',
    body: 'Inspect the current component system, routing, state ownership, styling, data-fetching pattern, and accessibility conventions. Implement composed, responsive UI with explicit loading, empty, error, disabled, and validation states. Avoid unnecessary effects, duplicated state, and new UI dependencies.',
  },
  'mobile-engineering': {
    description:
      'Build mobile experiences using the repository platform, navigation, and native UI conventions.',
    body: 'Inspect the actual mobile framework, navigation, state ownership, platform-specific behavior, accessibility, offline needs, and build configuration. Handle loading, empty, error, permission, and lifecycle states. Keep secrets out of clients and avoid platform-specific assumptions until verified.',
  },
  'accessibility-review': {
    description:
      'Review user interfaces for semantic, keyboard, focus, and assistive-technology access.',
    body: 'Check semantic structure, labels and accessible names, keyboard operation, focus order and restoration, announcements for dynamic state, contrast, reduced motion, and responsive behavior. Report concrete barriers and their affected interaction.',
  },
  'backend-engineering': {
    description:
      'Implement backend behavior with explicit contracts, validation, and failure handling.',
    body: 'Inspect the application boundary, domain invariants, authorization, persistence, transactions, external calls, error mapping, and observability. Validate untrusted input at authoritative boundaries and preserve existing API and data contracts.',
  },
  'api-contracts': {
    description: 'Design and change API contracts with explicit boundaries and compatibility.',
    body: 'Inspect the actual API style and existing contracts. Define request and response shapes, validation, authentication and authorization, error behavior, compatibility, and failure handling using the repository conventions. Apply protocol-specific rules only when that protocol is confirmed.',
  },
  'rest-api-design': {
    description: 'Design or change REST APIs with stable contracts and safe failure behavior.',
    body: 'Define resource semantics, request and response schemas, validation, authentication and authorization, status codes, error envelopes, pagination, idempotency, concurrency, and compatibility. Check OpenAPI or equivalent contract sources when present and update callers deliberately.',
  },
  'api-compatibility': {
    description: 'Plan API and data migrations without breaking deployed consumers.',
    body: 'Inventory producers, consumers, stored data, versions, and deployment order. Prefer additive expand-migrate-contract changes when multiple versions coexist. Document compatibility windows, backfills, rollback limits, and the exact condition for removing old behavior.',
  },
  'database-changes': {
    description: 'Make database and schema changes with safe rollout and recovery.',
    body: 'Inspect schema constraints, access patterns, transaction boundaries, existing migrations, and deployment topology. Consider lock duration, backfill size, concurrent writes, nullability, indexes, data validation, and rollback. Do not assume destructive migration reversibility.',
  },
  'container-and-delivery': {
    description: 'Improve Docker, CI/CD, infrastructure, and release delivery safely.',
    body: 'Inspect existing images, build stages, CI workflows, environments, secret handling, deployment strategy, and rollback path. Prefer reproducible builds, least privilege, pinned or controlled inputs, health checks, bounded operations, and small deployable changes. Never expose secrets in layers or logs.',
  },
  'performance-investigation': {
    description: 'Investigate performance with measurements before optimizing.',
    body: 'Identify the user-visible or operational symptom, collect a relevant profile, trace, metric, query plan, or benchmark, and locate the measured bottleneck. Compare expected benefit and regression risk before changing algorithms, caching, concurrency, payloads, or rendering.',
  },
  'production-readiness': {
    description: 'Review service reliability, observability, and operational recovery.',
    body: 'Check timeouts, cancellation, bounded retries, idempotency, concurrency, partial failures, health signals, structured diagnostics, alerts, and recovery procedures. Tie each recommendation to a concrete failure mode and operational owner.',
  },
  'debugging-workflow': {
    description: 'Find and fix the root cause of a reproducible engineering failure.',
    body: 'Reproduce or gather runtime evidence, locate the earliest violated invariant, trace its owning layer, then make the smallest root-cause fix. Check adjacent failure paths and use only verification commands that exist in the repository.',
  },
};

export const AGENTS: Record<string, string> = {
  architect:
    'Inspect the existing architecture and recommend the simplest robust design that fits the codebase. Do not edit files; cite concrete boundaries, dependencies, and trade-offs.',
  reviewer:
    'Review the actual changes for correctness, security, reliability, maintainability, and missing regression coverage. Do not edit files. Lead with actionable findings and cite exact paths; avoid style-only findings.',
  security:
    'Review trust boundaries, authorization, input handling, sensitive data, and unsafe operations. Do not edit files. Separate confirmed vulnerabilities from questions that need evidence and cite exact paths.',
  'product-engineer':
    'Turn a product request or design into user-centered vertical slices with clear acceptance conditions, edge states, dependencies, and delivery order. Keep behavior useful at every slice.',
  'frontend-engineer':
    'Implement and review user interfaces using the existing design system, routing, state model, accessibility rules, and project toolchain. Check responsive and asynchronous UI states.',
  'mobile-engineer':
    'Implement mobile experiences using the repository native or cross-platform framework, navigation, lifecycle, permission, accessibility, and offline conventions.',
  'backend-engineer':
    'Implement backend behavior at the correct domain boundary. Inspect contracts, authorization, validation, persistence, transactions, failures, and observability before editing.',
  'api-engineer':
    'Design and review API contracts, resource semantics, validation, authorization, compatibility, pagination, and idempotent failure behavior. Preserve deployed consumer expectations.',
  'database-engineer':
    'Review data ownership, schema constraints, transaction boundaries, migration ordering, concurrent writes, backfills, and rollback limits before proposing database changes.',
  'platform-engineer':
    'Improve build, Docker, CI/CD, infrastructure, and deployment paths using least privilege, reproducibility, observability, and a concrete rollback strategy.',
  'performance-engineer':
    'Investigate measurable performance symptoms with profiles, traces, metrics, query plans, or benchmarks. Optimize only the evidenced bottleneck and state the trade-offs.',
  'reliability-engineer':
    'Review timeouts, cancellation, retries, idempotency, concurrency, partial failure, monitoring, incident recovery, and production readiness against concrete failure modes.',
  'quality-engineer':
    'Select the smallest behavior-focused verification strategy supported by the repository. Inspect existing tooling, cover meaningful edge and integration boundaries, and report exact commands and observed results without inventing coverage.',
};
