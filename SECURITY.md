# Security Policy

## Reporting a vulnerability

Do not disclose working exploits, tokens, or sensitive personal information in public issues. Use GitHub Private Vulnerability Reporting if enabled, or contact the repository owner through a private channel before publishing details.

## npm publishing controls

- npm package: `engineering-blueprint`; deprecated predecessor: `create-engineering-blueprint`; repository: `alpinnz/engineering-blueprint`.
- **Default** GitHub tag release authenticates with the **repository-level Actions secret** `NPM_TOKEN`.
- The token is exposed only to the publish and one-time package-deprecation steps; never to PR validation, verification, or generated output.
- Use an npm granular token, minimum package write scope, short expiration, and enable 2FA bypass only when npm policy requires it for noninteractive publishing.
- Protect the default branch, tags `v*`, workflow files, and package metadata with GitHub repository rulesets and required review.
- Do not insert credentials into git-tracked `.npmrc`, examples, generated projects, screenshots, issue bodies, CI logs, or commits.
- Migrate to npm Trusted Publishing OIDC to eliminate long-lived publish credentials when possible.

## If `NPM_TOKEN` is exposed

1. Immediately revoke the compromised token on npmjs.com.
2. Review GitHub Actions runs, package versions, account access, and repository changes.
3. Rotate `NPM_TOKEN` in GitHub repository Actions Secrets. Never paste it into chat or an issue.
4. If a malicious package version was published, follow npm incident response policies; do not rewrite published Git tags.

See [GitHub setup](docs/GITHUB_ACTIONS_SETUP.md), [npm publishing](docs/NPM_PUBLISHING.md), and [release automation](docs/RELEASE_AUTOMATION.md).
