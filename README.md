# Engineering Blueprint Agent Toolkit

Install reusable engineering instructions, agents, skills, rules, and optional MCP hooks into an existing repository.

## Setup

```bash
npx create-engineering-blueprint@latest setup --framework react --language typescript
```

Setup previews the proposed files by default. Add `--apply` to create missing files. Existing files are preserved; use `--force --apply` to replace conflicts.

```bash
npx create-engineering-blueprint@latest setup \
  --target ./web \
  --framework react \
  --language typescript \
  --clients codex,claude \
  --agents reviewer \
  --skills testing-strategy,code-style \
  --apply
```

The shared instructions and rules provide a general engineering baseline. Framework and language selections add focused guidance. The package does not read a developer's home directory or alter application source files.

## MCP catalog

The optional read-only MCP server lists artifacts, reads selected guidance, and composes bundles. Connect it with `npx --yes --package create-engineering-blueprint@latest engineering-blueprint-mcp`. The MCP server does not write project files; use the `setup` command to preview and install artifacts.

See [MCP server setup](mcp-server/README.md) and [cross-client artifact details](cross-client/README.md).

## Development

- Node.js 22 or later; no runtime npm dependencies.
- `npm run lint` checks source syntax.
- `npm test` runs the toolkit and release checks.
- `npm pack --dry-run` previews the npm package contents.
- User-facing documentation is written in English.

See [Contributing](CONTRIBUTING.md), [framework profile authoring](docs/PROFILE_AUTHORING.md), [release requirements](docs/RELEASE_REQUIREMENTS.md), and [changelog](CHANGELOG.md).
