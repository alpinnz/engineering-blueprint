# Agent Toolkit Catalog

The MCP executable is the package's only consumer-facing interface. The package blocks JavaScript subpath exports; the internal toolkit barrel under `src/` is available only to the MCP adapter. The toolkit core lives under `src/`; `mcp-server/protocol.mjs` maps MCP requests to core operations, and `mcp-server/server.mjs` owns stdio and process startup. Dependencies point inward from the protocol adapter to the toolkit core.

`artifacts.mjs` contains the guidance catalog and bundle composition. `client-adapters.mjs` selects Portable, Codex, or Claude output through a small adapter factory. The shared adapter contract is documented with JSDoc; inheritance is unnecessary because these formats share a contract but no meaningful parent behavior. `workflows.mjs` selects task-specific roles, skills, rules, and phases. Curated profiles cover common stacks; unknown frameworks and languages receive generic evidence-first guidance.

## MCP workflow

Connect the package's `engineering-blueprint-mcp` server using the configuration in [the MCP guide](../mcp-server/README.md). MCP initialization instructions direct compatible agents to inspect the active repository and call `blueprint_plan_workflow` automatically for development work. The planner returns applicable perspectives, skills, rules, and phases. The agent can then fetch or compose relevant artifacts.

The server is read-only. It does not need an absolute project path and never writes to the repository. The coding agent reviews the composed bundle and applies requested files in the active project context.

## Client layouts

- Portable: `AGENTS.md`, `.agents/skills/*/SKILL.md`, and `.agents/agents/*.md` role cards. MCP-capable hosts can fetch these artifacts without native agent support.
- Codex: `AGENTS.md`, `.codex/agents/*.toml`, `.agents/skills/*/SKILL.md`, and `.codex/rules/*.md`.
- Claude Code: `CLAUDE.md`, `.claude/agents/*.md`, `.claude/skills/*/SKILL.md`, and shared `.codex/rules/*.md`.
- Codex and Claude bundles can include a `UserPromptSubmit` MCP hook that calls the planner once per prompt. It adds task guidance only; it does not inspect files, run commands, or edit source. Hook trust and review are controlled by the host.

Framework-aware bundles include `docs/framework/FRAMEWORK_GUIDE.md`; language guidance is added to agent and skill instructions when selected. See [engineering roles and dynamic workflows](ENGINEERING_WORKFLOWS.md) for the cross-discipline process and portability limits.
