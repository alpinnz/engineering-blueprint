# Engineering Blueprint Agent Toolkit

The toolkit is the package's primary product. It installs shared engineering instructions, selected framework guidance, native agent definitions, and skills for Codex and Claude Code. Its source of truth is the reusable baseline in this package and the versioned `.codex/rules/`; it does not read a developer's home directory at runtime.

## Install from npm

```bash
npx create-engineering-blueprint@latest setup --framework react --language typescript
```

Setup previews changes by default. Add `--apply` to create missing files. Existing files are preserved; use `--force --apply` only when you intend to replace conflicts.

```bash
npx create-engineering-blueprint@latest setup --target ./web --framework react --language typescript --clients codex,claude --agents reviewer --skills testing-strategy,code-style --hooks --apply
```

The selected framework and language add focused context to the shared instructions, rules, agents, and skills. The available `skills` are architecture review, code review, security review, testing strategy, and code style. The available `agents` are architect, reviewer, and security.

## Hooks

Hooks are opt-in with `--hooks`. They call the configured Engineering Blueprint MCP server after edits to add concise framework guidance. They do not execute project scripts, format files, run tests, or block edits. Use project formatters, linters, tests, and Git hooks for actual checks.

The generated MCP client command uses `npx` and the published `engineering-blueprint-mcp` binary. This requires a published toolkit version containing that binary and registry access on first run. Pin a reviewed package version for team configurations instead of relying on `latest`.

## MCP catalog

The read-only MCP server lets an agent list artifacts, read one artifact, and compose a file bundle before installation. It is optional; `setup` is the primary install path. MCP composition never writes into the target project.
