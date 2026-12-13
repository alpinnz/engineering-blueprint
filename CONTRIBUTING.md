# Contributing to Engineering Blueprint

Engineering Blueprint is an English-first Node.js MCP toolkit for provider-neutral engineering instructions, dynamic task workflows, specialist roles, skills, rules, curated framework guidance, and optional client hooks. Contributions should stay useful across repository hosts, frameworks, and MCP-capable AI providers.

## Set up the repository

1. Install Node.js 22 or later (prefer a currently supported LTS line).
2. Clone or unpack the repository; it has no runtime dependencies.
3. Run `npm ci --ignore-scripts` to install locked development tools.
4. Run `npm run hooks:install` once per clone to enable the repository's local Git hook.
5. Review [README](README.md), [MCP setup](docs/MCP_SERVER.md), and [Language Policy](docs/LANGUAGE_POLICY.md).

## Development workflow

- Open a focused issue or pull request with a clear description, reproducible steps and expected behavior.
- Prefer small, reviewable changes. Document architectural trade-offs and compatibility implications.
- For new framework profiles, follow [Profile Authoring](docs/PROFILE_AUTHORING.md); add profile metadata and a focused `FRAMEWORK_GUIDE.md`.
- For task selection and prompt context, edit `src/workflow/`. For roles, skills, rules, and profiles, edit `src/catalog/`. Keep bundle composition and client formats in `src/bundle/`, and MCP tools, resources, prompts, protocol, and transport in `src/mcp/`.
- Keep the MCP server read-only. It may return proposed paths and contents but must not inspect or modify the consuming project.
- Never add file writing, project command execution, or project-path access to the MCP server.
- Run `npm run format` to apply the configured TypeScript, JSON, and YAML formatting before committing.
- Run `npm run watch` during source development, or `npm run build` for a clean one-time compile. Both write to `dist/`; the npm package includes only the compiled runtime under `dist/src/`.
- The pre-commit hook runs `npm run precommit`; use `npm run prepublish:check` for the full release metadata and npm Registry preflight.
- Report only checks actually run and their observed results.
- Update documentation and changelog entries with behavior changes. All user-facing instructions must be written in English.

## Verify your changes

```sh
npm run format:check
npm test
npm run verify
npm run mcp:smoke
npm run mcp:interop
npm run prepublish:check
```

The quality-check matrix runs on Windows, macOS, and Linux with Node.js 22/24/26. `npm run verify` includes focused workflow regression tests. The matrix also installs the packed npm artifact into a temporary directory, starts its MCP server, and checks the Codex and Claude client setup bundles. Local checks on one OS do not imply success on all platforms.

`npm run mcp:interop` uses a pinned MCP Inspector CLI package and requires network access on a fresh machine. It checks tools, resources, and prompts with independent legacy and modern MCP clients.

## Reporting security issues

Do **not** post exploit details, secrets, or credentials in public issues. Contact the actual repository maintainer through their documented private security-reporting channel once it has been configured. This generated repository deliberately does not invent an email address or assume a particular host.

## Release notes

The npm package is published only by its authorized owner. See [Publishing Guide](docs/NPM_PUBLISHING.md), [Release Requirements](docs/RELEASE_REQUIREMENTS.md), and [Release Checklist](docs/RELEASE_CHECKLIST.md) for package ownership, tagged GitHub Actions release automation, verified artifacts, default repository Actions secret NPM_TOKEN, and optional OIDC migration. Do not publish under a namespace you do not control.

For this source repository, publishing is triggered by an **annotated** `vX.Y.Z` tag in `alpinnz/engineering-blueprint` after code review. Do not add npm tokens to PRs, source files, example code, or chat messages. The repository-level GitHub Actions secret `NPM_TOKEN` is injected only in the npm publish step. See [GitHub Actions Setup](docs/GITHUB_ACTIONS_SETUP.md) and [Security Policy](SECURITY.md).
