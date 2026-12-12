# npm Publishing Requirements

| ID | Requirement | Implementation / evidence |
|---|---|---|
| PUB-01 | A pushed `vX.Y.Z` annotated tag starts publishing | `.github/workflows/publish.yml` `on.push.tags`; tag object check |
| PUB-02 | Only the owner repository may publish | Workflow verifies `GITHUB_REPOSITORY=alpinnz/engineering-blueprint` |
| PUB-03 | Version and tag must match | `scripts/release-check.ts`, package.json and lockfile |
| PUB-04 | Tag commit must belong to default branch | Git verification step and `merge-base --is-ancestor` |
| PUB-05 | Quality validation precedes credentials | `verify` job: npm ci, formatter, TypeScript typecheck, unit tests, package contents, metadata and npm version preflight |
| PUB-06 | Publish exactly the artifact validated in CI | tarball upload/download and SHA256 verification |
| PUB-07 | Use least privilege CI permissions | `contents: read`; `id-token: write` only for opt-in OIDC job |
| PUB-08 | Publish and legacy-deprecation credentials come from GitHub repository Actions Secret `NPM_TOKEN` | `publish-token` and `deprecate-old-package` jobs, token scoped to their respective steps |
| PUB-09 | Support long-term tokenless publication | `publish-oidc` with `NPM_PUBLISH_METHOD=oidc`, npm Trusted Publisher |
| PUB-10 | Keep developer machines OS-agnostic | Node.js MCP stdio server for Windows, macOS, Linux; shell used only inside Ubuntu Actions runner |
| PUB-11 | Provide English-first product and release guidance | README, GITHUB_ACTIONS_SETUP, NPM_PUBLISHING, RELEASE_AUTOMATION |
| PUB-12 | Keep MCP composition read-only and framework-aware | Public library, MCP adapter, and framework profiles |
| PUB-13 | Cross-platform quality-check matrix is configured, not falsely claimed as run | `.github/workflows/quality.yml` |
| PUB-14 | Restrict repository metadata and release workflow edits | `.github/CODEOWNERS`; owners apply GitHub Rulesets |
| PUB-15 | Do not publish from a PR or an ordinary branch push | Trigger is only `on.push.tags` |
| PUB-16 | Deprecate the renamed package after publishing the replacement | `deprecate-old-package` job runs only after a successful `v4.0.1` publish |

## Prerequisites the maintainer must verify remotely

- GitHub repository `alpinnz/engineering-blueprint` exists and contains the workflows on its default branch.
- The account has control of the npm package name `engineering-blueprint` and can deprecate the predecessor `create-engineering-blueprint`.
- npm granular `NPM_TOKEN` has appropriate direct-publish access, is valid, and complies with npm 2FA/publishing rules. It is saved as a **repository Actions secret**.
- Branch and tag protection/rulesets are in place; `CODEOWNERS` alone does not enforce reviews.
- The exact version does not already exist in npm Registry.

Direct token publishing is expected to be removed by npm in January 2027. The included OIDC route is the recommended next step. All passwords/tokens remain under the maintainer's control.
