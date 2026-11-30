# Contributing to Engineering Blueprint

Engineering Blueprint is an English-first Node.js CLI that generates documentation and AI engineering instructions without changing application source code. Contributions should preserve its safety model and make the toolkit easier to maintain across frameworks and AI providers.

## Set up the repository

1. Install Node.js 22 or later (prefer a currently supported LTS line).
2. Clone or unpack the repository; it has no runtime dependencies.
3. Run `npm ci --ignore-scripts` to install locked development tools.
4. Run `npm run hooks:install` once per clone to enable the repository's local Git hook.
5. Review [README](README.md), [Quickstart](QUICKSTART.md), and [Language Policy](docs/LANGUAGE_POLICY.md).

## Development workflow

- Open a focused issue or pull request with a clear description, reproducible steps and expected behavior.
- Prefer small, reviewable changes. Document architectural trade-offs and compatibility implications.
- For new framework profiles, follow [Profile Authoring](docs/PROFILE_AUTHORING.md); provide the profile metadata and both framework guides.
- For new AI tools, follow [Multi-AI Compatibility](docs/MULTI_AGENT_COMPATIBILITY.md) and [Adapter Authoring](adapters/README.md).
- Keep the generator's default behavior preview-first. Do **not** make it overwrite manually edited or untracked project files.
- Never make a new config option silently enable `--apply`, `--execute`, network access, package installation, or deletion.
- Run `npm run format` to apply the configured JavaScript, JSON, and YAML formatting before committing.
- The pre-commit hook runs `npm run precommit`; use `npm run prepublish:check` for the full release metadata and npm Registry preflight.
- Make test assertions reflect actual behavior. Do not report an OS, Node version, or CI test as passing unless executed.
- Update documentation and changelog entries with behavior changes. All user-facing instructions must be written in English.

## Verify your changes

```sh
npm run format:check
npm run verify
npm run prepublish:check
```

The CI matrix is configured for Windows, macOS, and Linux, and Node.js 22/24/26. The generator is implemented and tested in Node.js only; historical manifest compatibility is covered by Node tests. Local testing on one OS does not imply success on all platforms.

## Reporting security issues

Do **not** post exploit details, secrets, or credentials in public issues. Contact the actual repository maintainer through their documented private security-reporting channel once it has been configured. This generated repository deliberately does not invent an email address or assume a particular host.

## Release notes

The npm package is published only by its authorized owner. See [Publishing Guide](docs/NPM_PUBLISHING.md), [Release Requirements](docs/RELEASE_REQUIREMENTS.md), and [Release Checklist](docs/RELEASE_CHECKLIST.md) for package ownership, tagged GitHub Actions release automation, verified artifacts, default repository Actions secret NPM_TOKEN, and optional OIDC migration. Do not publish under a namespace you do not control.

For this source repository, publishing is triggered by an **annotated** `vX.Y.Z` tag in `alpinnz/engineering-blueprint` after code review. Do not add npm tokens to PRs, source files, example code, or chat messages. The repository-level GitHub Actions secret `NPM_TOKEN` is injected only in the npm publish step. See [GitHub Actions Setup](docs/GITHUB_ACTIONS_SETUP.md) and [Security Policy](SECURITY.md).
