# GitHub Actions Setup Ã¢â‚¬â€ `alpinnz/engineering-blueprint`

> Release version: **4.0.6**. Last documentation review: **2026-12-27**.
> This project uses **GitHub repository-level Actions secret `NPM_TOKEN`** for immediate automated npm publishing. You do **not** need an Environment Secret or a GitHub Actions variable for the default mode.

## 1. Identity and entry points

| Item | Expected value | Where |
|---|---|---|
| GitHub repository | `alpinnz/engineering-blueprint` | <https://github.com/alpinnz/engineering-blueprint> |
| Release workflow | `.github/workflows/publish.yml` | Git repository |
| Branch quality checks | `.github/workflows/quality.yml` | Git repository |
| npm package | `engineering-blueprint` | <https://www.npmjs.com/package/engineering-blueprint> |
| npm Registry | `https://registry.npmjs.org/` | `package.json` `publishConfig` |
| npm token | `NPM_TOKEN` (repository secret, not a variable) | <https://github.com/alpinnz/engineering-blueprint/settings/secrets/actions> |
| Add npm token | `New repository secret` | <https://github.com/alpinnz/engineering-blueprint/settings/secrets/actions/new> |
| Optional authentication selector | `NPM_PUBLISH_METHOD` | GitHub repository Actions **Variables**; leave unset for token mode |
| Default branch | Whatever GitHub indicates (e.g. `main`) | Repository Settings |

The npm package name is a desired distribution identifier, **not proof of npm namespace ownership or package availability**. Verify npm ownership before the first release. This repository is `alpinnz/engineering-blueprint`; GitHub Actions writes require maintainer access and the configured publish credential.

## 2. One-time GitHub repository setup

1. Create/verify the repository under `alpinnz`; make it public if you want public source and npm provenance, subject to your release policy.
2. Copy the contents of this repository into it, including **hidden `.github/` files** and the committed `package-lock.json`.
3. Ensure `git remote -v` points at `https://github.com/alpinnz/engineering-blueprint.git` or your authorized SSH equivalent.
4. Ensure `.github/workflows/quality.yml` and `publish.yml` exist on the **default branch**.
5. In GitHub **Settings Ã¢â€ â€™ Actions Ã¢â€ â€™ General**, allow workflows to run; do not give the `GITHUB_TOKEN` general write permission. Workflows here request their own minimum permissions.
6. Set up branch protection / repository rulesets for your default branch and `v*` tags. Protect workflow files and `package.json` with required PR reviews. `CODEOWNERS` includes `@alpinnz` as owner; require Code Owner review in the branch rule if desired.
7. Confirm the desired npm package is still available or owned by your npm account. A public GitHub repo does not grant ownership of an npm package name.

## 3. Configure `NPM_TOKEN` exactly where you already opened GitHub

You have selected the **Repository Secrets** location, not an Environment Secret. Use these steps:

1. Open <https://github.com/alpinnz/engineering-blueprint/settings/secrets/actions>.
2. Select **New repository secret** at <https://github.com/alpinnz/engineering-blueprint/settings/secrets/actions/new>.
3. Set **Name** to `NPM_TOKEN` (case-sensitive).
4. Paste the npm **granular access token** into **Secret** and select **Add secret**.
5. Revisit the secrets list to confirm the **name** exists. GitHub does not reveal the token value afterward.
6. **Do not create** the repository variable `NPM_PUBLISH_METHOD` for default token mode. If it is currently `oidc`, change it to `token` or delete it under **Secrets and variables Ã¢â€ â€™ Actions Ã¢â€ â€™ Variables**.

The workflow accesses the repository secret at its publishing step. The one-time legacy-package deprecation step used the secret for the v4.0.1 migration release:

```yaml
- name: Verify checksum and publish renamed package
  env:
    NODE_AUTH_TOKEN: ${{ secrets.NPM_TOKEN }}
  run: |
    # The workflow checks the token is nonempty, validates the .tgz checksum,
    # then executes npm publish on the validated artifact.
```

GitHub exposes repository-level Actions secrets to eligible jobs by `${{ secrets.NAME }}`. **Do not** add the token to `package.json`, a tracked `.npmrc`, CI logs, README, or your prompts. `NODE_AUTH_TOKEN` is scoped to publishing and the one-time v4.0.1 deprecation step, not the verification job.

### Required npm token permissions

- Token type: **Granular Access Token** from the npm account that owns/has publish access to the package.
- Package/scope access: publish `engineering-blueprint` and deprecate every version of `create-engineering-blueprint`. For first publication, verify npm's new-package permissions; the token may need broader access before release.
- Permission: **Read and write (publish and stage)** for unattended direct `npm publish`, **not** read-only or stage-only.
- 2FA: enable npm account 2FA; **Bypass 2FA** on the token only when necessary for noninteractive direct publishing under your npm package's policy.
- Expiry: short and actively rotated. npm's direct token publishing is targeted for removal **January 2027**; plan to migrate to Trusted Publishing OIDC.

GitHub `NPM_TOKEN` is an **npm Registry token**, not a Node.js API key, GitHub Personal Access Token, or `GITHUB_TOKEN`. The token's existence does not prove its current permissions or that npm will accept a publish. See [npm token documentation](https://docs.npmjs.com/about-access-tokens/).

## 4. Verify release files and package metadata

`package.json` and `package-lock.json` both use version `4.0.6`. The package metadata points at:

```text
name:        engineering-blueprint
repository:  https://github.com/alpinnz/engineering-blueprint.git
homepage:    https://github.com/alpinnz/engineering-blueprint#readme
bugs:        https://github.com/alpinnz/engineering-blueprint/issues
```

Before tagging, run on any supported OS (Windows, macOS, or Linux):

```bash
npm ci --ignore-scripts
npm run precommit
npm run prepublish:check
npm run release:check -- --tag v4.0.6 --repo alpinnz/engineering-blueprint
npm pack --dry-run --json
```

The release preflight checks package identity, version, registry configuration, committed lockfile, mandatory docs, and workflow presence. It does **not** authenticate against npm or check that the package name is available.

## 5. Push commit and annotated tag

After code review and green branch CI:

```bash
git add .
git commit -m "release: prepare engineering blueprint v4.0.6"
git push origin main

git tag -a v4.0.6 -m "Release v4.0.6"
git push origin v4.0.6
```

If no files changed, skip the commit step. Replace `main` if your actual default branch differs. **Never tag a commit before it has been merged into your default branch.** The workflow specifically checks that the tagged commit belongs to the default branch.

Only **pushing the tag** starts publishing; an ordinary commit or branch push runs CI but does not publish.

## 6. GitHub Actions pipeline

```text
push v4.0.6 tag (annotated)
   |
   v
verify job (no npm secret)
   - GitHub repository = alpinnz/engineering-blueprint
   - tag = v4.0.6, version = 4.0.6, commit on default branch
   - npm ci / format / syntax / package contents / release metadata / npm version availability
   - npm pack -> .tgz -> SHA256SUMS -> GitHub artifact
   |
   v
publish-token job (default)
   - downloads the exact tested .tgz
   - checks SHA256, checks secret is present
   - NODE_AUTH_TOKEN = secrets.NPM_TOKEN (publish step only)
   - npm publish <artifact> --access public --ignore-scripts
   |
   v
deprecate-old-package job (v4.0.1 migration release only)
   - not run by v4.0.6
   |
   v
npm Registry: engineering-blueprint@4.0.6
Legacy package: create-engineering-blueprint (deprecated during v4.0.1 migration)
```

Find the run at <https://github.com/alpinnz/engineering-blueprint/actions>. The `verify` job cannot access `NPM_TOKEN`; the `publish-token` job accesses it only at publication time. This workflow intentionally does not need a GitHub Environment to work with repository-level Secrets.

## 7. Verify the npm release

```bash
npm view engineering-blueprint@4.0.6 version
npm view engineering-blueprint dist-tags --json
npm view create-engineering-blueprint@4.0.0 deprecated
npx --yes --package engineering-blueprint@4.0.6 engineering-blueprint-mcp
```

Configure an MCP client with the published package and call `blueprint_list_artifacts`. Do not assume success until the Actions log and npm Registry confirm publication.

## 8. Upgrade to tokenless OIDC (recommended for 2027 and beyond)

1. Publish/claim the npm package, then open npmjs.com Ã¢â€ â€™ Package Settings Ã¢â€ â€™ **Trusted Publisher**.
2. Select GitHub Actions: owner **`alpinnz`**, repository **`engineering-blueprint`**, workflow filename **`publish.yml`**; leave environment name **empty**, because the included workflow does not use a GitHub environment.
3. Enable permission to call `npm publish` (not only `npm stage publish`).
4. In GitHub Actions **Variables**, set `NPM_PUBLISH_METHOD` to **`oidc`**. (Default token mode is selected when the variable is unset or `token`.)
5. Push a new version tag. The `publish-oidc` job runs with `id-token: write` and npm >=11.5.1; no npm secret is injected.
6. After a verified OIDC release, revoke the old token and remove `NPM_TOKEN` from repository secrets.

Complete the first successful OIDC publish within **2 days** of creating the trusted-publisher configuration. npm expires a new configuration if it is not validated within that window; recreate it if it expires.

**Note:** OIDC requires an npm package association and an authorized GitHub-hosted workflow. npm currently targets removal of direct publishing via granular 2FA-bypass tokens in **January 2027**. If OIDC cannot be used, consider **stage-only** token publishing with explicit npm 2FA approval (not an automatic public release). See <https://docs.npmjs.com/staged-publishing/>.

## 9. Common failures

| Error/symptom | What to check |
|---|---|
| `Missing NPM_TOKEN` | Add it under the repository Actions **Secrets**, not only Variables; check exact uppercase name |
| `E401` / `ENEEDAUTH` | Token malformed/expired/revoked, `NODE_AUTH_TOKEN` missing, wrong npm registry |
| `E403` | Token lacks package write access, npm namespace owned by someone else, 2FA rules block automation, version already exists |
| `E_STAGE_REQUIRED` | Stage-only token cannot direct publish; use OIDC or staged publishing with manual approval |
| Branch ancestry failure | Tag must reference a commit on the GitHub default branch |
| Tag object failure | Use `git tag -a`, not lightweight `git tag` |
| Version mismatch | Use new matching package.json/lockfile version and `vX.Y.Z` tag; don't reuse a published version |
| Unexpected OIDC job | Delete `NPM_PUBLISH_METHOD` or set it to `token` |
| Workflow does not start | Check that `.github/workflows/publish.yml` is on default branch, tag starts with `v`, Actions are enabled |
| Initial package creation fails | Confirm name availability and npm ownership; use interactive first publish or staged initial publication |

## Security reminders

- Restrict branch and `v*` tag creation in **Settings Ã¢â€ â€™ Rules Ã¢â€ â€™ Rulesets**.
- Review workflow and dependency changes before merging.
- Use `CODEOWNERS`, require code-owner review, and rotate granular tokens.
- Never log tokens, paste them into chat, or commit `.npmrc` credentials.
- Do not force-push published tags or republish an immutable `name@version`.

## Official references

- [GitHub repository Actions secrets](https://docs.github.com/en/actions/how-tos/write-workflows/choose-what-workflows-do/use-secrets)
- [npm granular tokens](https://docs.npmjs.com/about-access-tokens/)
- [npm CI/CD publishing](https://docs.npmjs.com/using-private-packages-in-a-ci-cd-workflow/)
- [npm Trusted Publishing](https://docs.npmjs.com/trusted-publishers/)
- [npm staged publishing](https://docs.npmjs.com/staged-publishing/)
