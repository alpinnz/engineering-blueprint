# npm Publishing Checklist â€” `alpinnz/engineering-blueprint`

## First-time setup

- [ ] The GitHub repository is configured with these files, including `.github/workflows/publish.yml` and the default branch.
- [ ] The npm package `engineering-blueprint` is available or owned by the publishing account; 2FA is enabled.
- [ ] The publishing credential can write to `engineering-blueprint` and deprecate `create-engineering-blueprint`.
- [ ] At <https://github.com/alpinnz/engineering-blueprint/settings/secrets/actions>, repository Actions secret **`NPM_TOKEN`** exists; it is an npm granular token, not a GitHub token.
- [ ] The granular token has package write + direct publish permission and correct 2FA behavior; expiry and rotation are understood.
- [ ] `NPM_PUBLISH_METHOD` repository variable is **unset** (default token mode) or explicitly `token`; if OIDC is chosen, it is `oidc` and Trusted Publisher is configured.
- [ ] GitHub Actions are enabled and GitHub branch + `v*` tag rulesets restrict unauthorized releases.
- [ ] `CODEOWNERS` exists; the repository rule requiring code owner review is enabled if needed.
- [ ] Package metadata points to `alpinnz/engineering-blueprint` and uses the npm registry.

## Every stable release

- [ ] Version updated consistently: `package.json`, `package-lock.json`, and docs. **Version must be new and unused on npm.**
- [ ] `npm ci --ignore-scripts --no-audit --no-fund` succeeds on a supported Node.js version.
- [ ] `npm run precommit` passes formatting, TypeScript typecheck, unit tests, package packing, and current release metadata checks.
- [ ] `npm run prepublish:check` confirms all local checks pass and the exact package version is not already listed in npm.
- [ ] `npm run release:check -- --tag v4.0.2 --repo alpinnz/engineering-blueprint` passes (change tag for later releases).
- [ ] `npm pack --dry-run --json` contains no credentials, `.env`, or unintended files.
- [ ] Source reviewed, merged to GitHub default branch and branch CI is green.
- [ ] Commit pushed, then **annotated** `v4.0.2` tag pushed; don't tag a different commit.
- [ ] GitHub Actions `verify` job passes and the expected token or OIDC job runs.
- [ ] The Registry has the exact new version: `npm view engineering-blueprint@4.0.2 version`.
- [ ] Verify the installed npm package exposes `engineering-blueprint-mcp` and inspect the packed file list.
- [ ] Confirm `create-engineering-blueprint` shows the migration deprecation notice after the replacement is published.
- [ ] Document remaining issues and next release changes in `CHANGELOG.md`.

## Security and recovery

- [ ] Keep npm credentials out of code, issues, logs, and commits.
- [ ] On credential exposure, revoke/rotate token and investigate any published package versions.
- [ ] A failed release is not fixed by force-pushing an already published tag.
- [ ] Plan migration to npm Trusted Publishing OIDC before January 2027.

See [GitHub setup](GITHUB_ACTIONS_SETUP.md) and [npm publishing](NPM_PUBLISHING.md).
