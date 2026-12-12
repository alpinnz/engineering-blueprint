# npm Release Automation Design â€” GitHub Tag to npm Registry

## Contract

- **Source:** `alpinnz/engineering-blueprint`.
- **Package:** `engineering-blueprint`.
- **Entry point:** `.github/workflows/publish.yml`.
- **Release trigger:** pushed *annotated* stable `vMAJOR.MINOR.PATCH` tag on default-branch commit.
- **Default authentication:** `secrets.NPM_TOKEN` from **GitHub Repository Actions Secrets**. No GitHub Environment or variable is needed.
- **Optional authentication:** npm Trusted Publishing OIDC, enabled only by repository variable `NPM_PUBLISH_METHOD=oidc`.
- **Not a publishing trigger:** ordinary branch push or pull request.

```text
Tag push v4.0.2
      |
      v
verify -- source identity, branch ancestry, tag, npm version, docs
      |
      +-- npm ci, prepublish:check (format, TypeScript typecheck, unit tests, package contents, metadata, registry version)
      |
      +-- npm pack --ignore-scripts -> checksummed .tgz artifact
      |
      +--------------------------+
      |                          |
      v                          v
publish-token (default)   publish-oidc (opt-in)
  secrets.NPM_TOKEN         GitHub OIDC id-token
  NODE_AUTH_TOKEN           npm Trusted Publisher
      |                          |
      +-------------+------------+
                    v
              npm publish .tgz
                    |
                    v
       engineering-blueprint@4.0.2
                    |
                    v
       deprecate create-engineering-blueprint
```

## Protection boundaries

1. **Verify job:** `permissions: contents: read`, no npm publishing credentials. Checks strict owner/repo, real annotated tag object, tagged commit matches GitHub event SHA, default branch ancestry, `package.json` metadata and lockfile, and runs quality checks.
2. **Artifact:** exactly one tarball from the verified commit; SHA256 stored alongside it, checked again before publish.
3. **Publishing jobs:** conditionally exclusive; the selected token or OIDC path publishes the verified artifact.
4. **Legacy migration:** only after v4.0.2 publishes successfully, a separate job uses `NPM_TOKEN` to deprecate all `create-engineering-blueprint` versions, including when the publish job used OIDC. The token needs access to both package names.
5. **Tamper resistance:** no unreviewed pull request is executed in a secret-bearing job. The publisher invokes `npm publish <tarball> --ignore-scripts`; the deprecation job runs only for the fixed migration tag.
6. **Concurrency:** per-tag release workflow prevents overlapping releases of the same tag, but a successful npm version can never be published again; investigate a failed retry rather than rewriting the version.

## Configuration matrix

| `NPM_PUBLISH_METHOD` repository variable | Jobs | Credential | Requires extra npm setup |
|---|---|---|---|
| unset (default) | `publish-token` | repository secret `NPM_TOKEN` | Granular token with direct-publish permission |
| `token` | `publish-token` | repository secret `NPM_TOKEN` | Same as default |
| `oidc` | `publish-oidc` | GitHub OIDC | Trusted Publisher for `alpinnz/engineering-blueprint`, workflow `publish.yml`, **no** environment |
| anything else | Verification fails | none | Correct variable before new release |

Do not store the same token in two places unnecessarily. If an environment secret called `NPM_TOKEN` is configured later, understand GitHub secret precedence; this workflow does not declare a deployment environment.

## Production requirements and practical limits

- Tag rulesets and default-branch protection must be configured in the GitHub UI; this archive cannot enable account policies remotely.
- The user must have npm publish rights for the package name and an npm 2FA policy compatible with the selected method.
- The direct-token default is for the user's existing setup and is **temporary** due to the npm January 2027 deprecation target. For sustained unattended publishing, migrate to OIDC.
- GitHub-hosted macOS/Windows quality checks are described in `.github/workflows/quality.yml`. A local run cannot prove those hosts have passed.
- Published npm package names and versions are immutable. Do not use `npm unpublish` as a rollback mechanism; publish an updated patch or deprecate as appropriate.

## Related documents

- [Exact GitHub settings and clickable links](GITHUB_ACTIONS_SETUP.md)
- [Complete npm publication guide](NPM_PUBLISHING.md)
- [Requirements](RELEASE_REQUIREMENTS.md)
- [Release checklist](RELEASE_CHECKLIST.md)
