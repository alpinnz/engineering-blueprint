# Next.js Engineering Guide — {{PROJECT_NAME}}

## Verify application shape
Inspect actual Next.js major version, App Router vs Pages Router, rendering strategy, deployment target, bundler and runtime. Never assume a new router architecture can be dropped into an existing project.

## Boundaries and correctness
- Respect React Server Components vs Client Components and keep secrets/server-only functions on the server.
- Be deliberate about caching, revalidation, dynamic routes and streaming behavior in the actual version.
- Enforce authentication and resource authorization in server actions/route handlers, not just page guards.
- Avoid leaking sensitive data from environment variables or serialized props.
- Keep feature contracts and API/data access responsibilities explicit.

## Performance and quality
- Measure Core Web Vitals, route bundles, image loading and server work with real deployment settings.
- Test loading/error/not-found states, metadata/SEO, navigation and accessibility.
- Use existing lint, typecheck, test and build scripts where present; review build-time secrets and external dependencies.

## Project verification
- [ ] Confirm router mode and rendering/caching capabilities in installed version.
- [ ] Map auth checks, data layer, API routes/server actions and boundary between server/client code.
- [ ] Verify deployment adapter, build scripts and observable production errors.
