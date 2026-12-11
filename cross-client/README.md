# Agent Toolkit Catalog

The `artifacts.mjs` module is the source catalog for general engineering instructions, three focused agents, five reusable skills, policy rules, and framework and language guidance. `profiles.mjs` loads the framework profile metadata used by catalog discovery.

## MCP workflow

Connect the package's `engineering-blueprint-mcp` server using the configuration in [the MCP guide](../mcp-server/README.md). Ask the coding agent for the needed framework, language, agents, skills, and rules. The agent can call `blueprint_list_artifacts` to discover IDs, then `blueprint_compose_bundle` to receive the proposed paths and file contents.

The server is read-only. It does not need an absolute project path and never writes to the repository. The coding agent reviews the composed bundle and applies the requested files in the active project context.

## Client layouts

- Codex: `AGENTS.md`, `.codex/agents/*.toml`, `.agents/skills/*/SKILL.md`, and `.codex/rules/*.md`.
- Claude Code: `CLAUDE.md`, `.claude/agents/*.md`, `.claude/skills/*/SKILL.md`, and shared `.codex/rules/*.md`.
- Optional hooks add an MCP-backed post-edit guidance hook. They do not run shell commands or project checks.

Framework-aware bundles include `docs/framework/FRAMEWORK_GUIDE.md`; language guidance is added to agent and skill instructions when selected.
