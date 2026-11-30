# React Framework Tuning Loop

## Focused loop
1. **Inspect:** pick one real interaction; inspect React profiler, network waterfall, state ownership, component tests and accessibility evidence.
2. **Baseline:** record CPU/render counts, user-perceived latency or bundle bytes **with hardware/build context**.
3. **Hypothesis:** define exact fix (e.g. isolate expensive state, eliminate redundant effect or prevent stale request).
4. **Patch:** apply the smallest change respecting app boundaries.
5. **Validate:** run existing lint/typecheck/test/build scripts; compare behavioral and accessibility regressions.
6. **Review:** assess security, SSR/CSR assumptions if applicable, UX and measured outcome; record next action.

## Automatic checks (when scripts are present)
- `{{PACKAGE_MANAGER}} run lint`
- `{{PACKAGE_MANAGER}} run typecheck`
- `{{PACKAGE_MANAGER}} run test`
- `{{PACKAGE_MANAGER}} run build`

Only available scripts are selected. Missing checks are **not passes**. Adjust to package manager scripts verified in the repository.

## React-specific tuning dimensions
- Component/state ownership; render frequency and effect lifecycle.
- Route-level bundles, lazy loading, hydration/network timings (if relevant).
- Accessibility/keyboard behavior; error boundaries, loading/empty states.
- API contract errors, race conditions and cache invalidation.

Use `npx create-engineering-blueprint@latest tune --target PROJECT --focus performance --execute --record`, implement a verified change, then repeat. The command does not generate code or optimize the app by itself.
