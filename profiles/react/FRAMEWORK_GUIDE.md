# React Engineering Guide — {{PROJECT_NAME}}

**Framework:** React, actual version/toolchain **must be verified** in `package.json`.

## Architecture conventions
- Prefer feature-oriented organization when the project size warrants it; preserve existing established layout. Example *option*, not an instruction to reorganize:
  `src/app/`, `src/features/<name>/`, `src/shared/ui/`, `src/shared/lib/`, `src/shared/api/`, `src/test/`.
- Keep presentational components focused; put reusable side effects and state transitions in well-named hooks/services when complexity justifies it.
- Distinguish local UI state, URL state, server cache, and global application state; avoid a new global store without actual need.
- Keep network/API DTOs at integration boundaries and validate untrusted server responses when necessary.
- Protect accessibility, semantic HTML, keyboard navigation and meaningful loading/error/empty states.

## Correctness and hooks
- Follow Rules of Hooks; treat effects as synchronization with external systems, **not** default derived state.
- Avoid effects for values calculable during render; use memoization only when measured or necessary for referential stability.
- Handle stale async results, abort/cancellation, race conditions and unmount cases.
- Prefer explicit component contracts and TypeScript types when project uses TS; don't retrofit TS for unrelated fixes.
- For routing, use the existing router and preserve deep links, auth redirect and error handling.

## Security
- Never assume a client-side route guard enforces authorization: backend must authorize resources.
- Avoid unsafe HTML insertion; use trusted sources/sanitization for required rich text.
- Avoid logging tokens/PII and persisting sensitive tokens in unsafe storage without threat-model approval.
- Validate user-supplied redirects and URLs; use secure authentication/session flow.

## Testing
- Component behavior tests with React Testing Library (if already used); assert accessible interactions over component internals.
- Test custom hooks and async states; add E2E coverage for critical user journeys.
- Keep snapshot tests limited and meaningful; accessibility checks complement functional tests.

## Anti-patterns
- Overusing `useEffect`, premature useMemo/useCallback, monolithic components, prop drilling without design, unbounded context providers, fabricated API contracts and fake frontend authorization.

## Project verification checklist
- [ ] Inspect React and build tool versions, TypeScript settings, router and existing state management.
- [ ] Confirm package manager and scripts from manifest/lockfile.
- [ ] Record source modules, API clients, auth flow, test runners and deployment target.
