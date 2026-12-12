# Publishing `engineering-blueprint` to npm (v4.0.2)

**Owner-specific setup:** GitHub source repository **`alpinnz/engineering-blueprint`**, **GitHub Actions repository secret `NPM_TOKEN`** for npm authentication, tagged GitHub release workflow. The MCP server and guides are English-first. The Node.js MCP server runs on Windows, macOS, and Linux.

> **Release flow:** This guide describes the v4.0.2 tag-triggered release. npm publication is complete only after GitHub CI, the pre-publish checks, and the publish job all succeed. Check the [npm package page](https://www.npmjs.com/package/engineering-blueprint) for current availability.
>
> **Security advisory (November 2026):** npm is targeting **January 2027** for removal of direct publishing with bypass-2FA granular access tokens. The included `NPM_TOKEN` route matches the current request, but **npm Trusted Publishing OIDC is the recommended long-term method**. Alternative: stage-only tokens + 2FA approval. See [npm documentation](https://docs.npmjs.com/about-access-tokens/).

## 1. What this repository publishes

| Field | Value |
|---|---|
| npm name | `engineering-blueprint` |
| version in current source | `4.0.1` |
| MCP executable | `engineering-blueprint-mcp` |
| GitHub | `https://github.com/alpinnz/engineering-blueprint` |
| workflow | `.github/workflows/publish.yml` |
| GitHub secret | `NPM_TOKEN` under **Settings â†’ Secrets and variables â†’ Actions â†’ Repository Secrets** |
| default authentication | `token` (no variable required) |
| opt-in authentication | `oidc` (set `NPM_PUBLISH_METHOD=oidc` in GitHub Actions Variables) |
| MCP host requirement | Node.js `>=22` to run the MCP server; release runner uses Node.js 24 |
| npm access | Public npm Registry |

MCP clients start the package with `npx --package engineering-blueprint engineering-blueprint-mcp`. The registry name must be available or owned by the account publishing it.

The v4.0.2 release migrates from `create-engineering-blueprint`. After the new package publishes successfully, a follow-up job deprecates every version of the old package and directs users to `engineering-blueprint`. This one-time deprecation step uses `NPM_TOKEN` even when package publication uses OIDC.

## 2. GitHub Secrets â€” matching your current setup

Use the following GitHub links:

1. **[Actions secrets](https://github.com/alpinnz/engineering-blueprint/settings/secrets/actions)**
2. **[New repository secret](https://github.com/alpinnz/engineering-blueprint/settings/secrets/actions/new)**

Store `NPM_TOKEN` as a **repository-level** Actions secret. Do not use GitHub Variables to store token contents. The default workflow reads it as:

```yaml
env:
  NODE_AUTH_TOKEN: ${{ secrets.NPM_TOKEN }}
```

The publish step and post-publish deprecation step receive this value; the verify job does not. You do **not** have to create a GitHub environment named `npm-release` for default token mode, and you do **not** have to configure `NPM_PUBLISH_METHOD=token` explicitly. If this variable was previously set to `oidc`, set it to `token` or delete it.

### Which npm token should be used?

Create a **granular npm access token**, not a GitHub access token. Give it permission to publish `engineering-blueprint` and deprecate `create-engineering-blueprint`. Prefer narrow write access for those packages, a short expiration, npm account 2FA, and 2FA-bypass only if required for noninteractive direct publishing. A **stage-only** token is safer but will not work with the default `npm publish` job; it needs `npm stage publish` and subsequent maintainer 2FA approval. Confirm permissions on npmjs.com before releasing.

If package `engineering-blueprint` has never been published, the npm account must have authorization to create it. You may first publish a reviewed initial release interactively, or use npm's staged first-publication route. A GitHub secret by itself does not create npm package ownership.

## 3. Source setup and local verification

This archive already contains the intended GitHub metadata, so **`release:configure` is optional** unless you move the project to another owner/repository.

```bash
npm ci --ignore-scripts
npm run hooks:install # once per contributor clone
npm run format
npm run precommit
npm run prepublish:check
npm run release:check -- --tag v4.0.2 --repo alpinnz/engineering-blueprint
npm pack --dry-run --json
```

`precommit` checks formatting, TypeScript types, unit tests, package contents, and release metadata. `prepublish:check` additionally queries the public npm Registry with a 15-second timeout and fails if the exact version is already published or the registry cannot be reached. `release:check` validates the annotated tag's version and repository metadata without network access or secrets.

## 4. GitHub security configuration

Before pushing the release tag:

1. Merge the code and `.github/workflows/*.yml` files to the repository default branch.
2. GitHub **Settings â†’ Rules â†’ Rulesets**: restrict `v*` tag creation/deletion; protect the default branch and require CI/PR reviews. Require code-owner review if you want `.github/CODEOWNERS` to be enforceable.
3. GitHub **Settings â†’ Actions â†’ General**: confirm workflows are allowed and default token permissions remain read-only. Each job requests its own specific permissions.
4. Validate the repository secret **name** `NPM_TOKEN` is present. The value is never readable back from GitHub.
5. Confirm the npm package name/owner and ensure its `4.0.1` version has not been published previously.

See [GitHub Actions setup](GITHUB_ACTIONS_SETUP.md) for exact URLs and screenshots-free instructions.

## 5. Automated release from a pushed annotated Git tag

```bash
# Update changelog and source, commit and push to the actual default branch.
git add .
git commit -m "release: prepare v4.0.2"
git push origin main

# Create an annotated tag *after* the commit is on the default branch.
git tag -a v4.0.2 -m "Release v4.0.2"
git push origin v4.0.2
```

After this tag event, GitHub Actions automatically:

1. Confirms source repository = `alpinnz/engineering-blueprint`.
2. Requires an annotated stable tag that resolves to the GitHub trigger SHA.
3. Requires the tagged commit to be reachable from the default branch.
4. Validates package version, lockfile, README, publishing configuration, and GitHub metadata.
5. Runs npm CI, formatting, TypeScript typecheck, unit tests, and package-content checks without the publishing token.
6. Creates and signs an SHA256 checksum for **one** `.tgz` release artifact.
7. Downloads the artifact into the selected publish job, confirms checksum and injects the secret only for `npm publish`.
8. Publishes `engineering-blueprint@4.0.2` with `--access public` if npm Registry authorization allows it.
9. After successful publication, deprecates all `create-engineering-blueprint` versions with a migration notice.

An ordinary `git push origin main` **does not publish**. Only a matching annotated tag push starts release. Failed workflows cannot be used as evidence that the npm Registry accepted the package.

## 6. Validate the published result

After a green GitHub Actions release and a successful npm Registry response:

```bash
npm view engineering-blueprint@4.0.2 version
npm view engineering-blueprint dist-tags --json
npm view create-engineering-blueprint@4.0.0 deprecated
npx --yes --package engineering-blueprint@4.0.2 engineering-blueprint-mcp
```

Configure an MCP client with the published package and verify it can call `blueprint_list_artifacts`. A package with an already-published `name@version` cannot be re-published or overwritten, even after unpublishing.

## 7. Upgrade to Trusted Publishing (recommended)

After publishing the package's first version, configure its npm **Trusted Publisher**:

- Provider: **GitHub Actions**
- Owner: **`alpinnz`**
- Repository: **`engineering-blueprint`**
- Workflow filename: **`publish.yml`** (just the filename)
- Environment: **leave blank** (there is no GitHub environment in this workflow)
- Allowed action: **direct `npm publish`** (enable explicitly if npm prompts)

Then set GitHub Actions repository variable `NPM_PUBLISH_METHOD=oidc`. Complete a successful OIDC publish within **2 days** of creating the trusted-publisher configuration; npm expires configurations that are not validated in that window. A new tagged release uses the OIDC job (`id-token: write`) instead of the token job. Confirm it works, then revoke and remove `NPM_TOKEN`. This is the best method for **fully unattended** publication after direct token publishing is retired.

If you must retain a token after that date, migrate to npm **staged publishing**. A stage-only token can upload a version with `npm stage publish`; an npm maintainer must review/approve it with 2FA. It will not automatically become public on tag push.

## 8. Troubleshooting

| Symptom | Action |
|---|---|
| Workflow says `Missing NPM_TOKEN` | Add **repository-level** secret `NPM_TOKEN` under the supplied Actions secrets link; check capitalization |
| Unexpected `publish-oidc` job | Clear `NPM_PUBLISH_METHOD` or set it to `token` in Actions Variables |
| npm `E401` / `ENEEDAUTH` | Check token validity, lifetime, and registry; regenerate and rotate secret if needed |
| npm `E403` | Check package ownership, package write permission, npm 2FA policy, name collision, or duplicate version |
| npm `E_STAGE_REQUIRED` | Token is stage-only; switch to OIDC or implement manual-approval staging |
| Tag rejected as lightweight | Use `git tag -a vX.Y.Z` |
| Tag/version mismatch | Update version and lockfile, then create **new** tag; do not move a published tag |
| Branch ancestry check failed | Merge tagged commit into default branch, then create a new tag for a new version |
| npm package name taken | Select owned unscoped name or a scoped package, update metadata, lockfile and docs |
| Repo secret was accidentally pasted into a file | Revoke the npm token immediately, rotate GitHub secret, investigate workflow and repository history |

## 9. Related documents and official references

- [GitHub Actions Setup](GITHUB_ACTIONS_SETUP.md)
- [Release Automation Architecture](RELEASE_AUTOMATION.md)
- [Release Requirements](RELEASE_REQUIREMENTS.md)
- [Release Checklist](RELEASE_CHECKLIST.md)
- [Security Policy](../SECURITY.md)
- <https://docs.github.com/en/actions/how-tos/write-workflows/choose-what-workflows-do/use-secrets>
- <https://docs.npmjs.com/trusted-publishers/>
- <https://docs.npmjs.com/about-access-tokens/>
- <https://docs.npmjs.com/staged-publishing/>
