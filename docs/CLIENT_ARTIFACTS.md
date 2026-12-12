# Agent Toolkit Catalog

The MCP executable is the package's only consumer-facing interface. The package blocks JavaScript subpath exports. Source modules are grouped by responsibility:

```text
src/workflow/plan-workflow.ts      Pure task selection
src/workflow/prompt-context.ts    Prompt hook guidance
src/catalog/artifact-catalog.ts   Artifact discovery and content
src/catalog/agent-skill-catalog.ts Role and skill definitions
src/catalog/profile-catalog.ts    Curated profile loading
src/bundle/compose-bundle.ts      Bundle selection and file composition
src/bundle/client-adapters.ts     Portable, Codex, and Claude formats
src/mcp/tools.ts                  MCP tool definitions and calls
src/mcp/resources.ts              MCP resource listing and reads
src/mcp/prompts.ts                MCP prompt listing and content
src/mcp/protocol.ts               JSON-RPC dispatch and client state
src/mcp/server.ts                 Stdio transport and executable
src/package-root.ts               Shared package asset root
```

Dependencies flow from the MCP boundary to the catalog, bundle composer, and workflow selector; the bundle composer depends on the catalog and client formats. `npm run build` compiles the executable into `dist/src/mcp/server.js`; the build clears stale output before compiling. `npm run watch` recompiles on changes. The npm package contains the compiled runtime under `dist/src/`, while local release scripts and tests stay out of the package.

`artifact-catalog.ts` owns artifact discovery and content; `compose-bundle.ts` selects and renders files from that catalog. `client-adapters.ts` selects Portable, Codex, or Claude output through a small adapter factory with an explicit TypeScript adapter interface. `McpProtocol` owns per-connection client state; adapters remain simple functions because they have no mutable state or shared implementation. `plan-workflow.ts` selects task-specific roles, skills, rules, and phases. Curated profiles cover common stacks; unknown frameworks and languages receive generic evidence-first guidance.

## MCP workflow

Connect the package's `engineering-blueprint-mcp` server using the configuration in [the MCP guide](MCP_SERVER.md). MCP initialization instructions direct compatible agents to inspect the active repository and call `blueprint_plan_workflow` automatically for development work. The planner returns applicable perspectives, skills, rules, and phases. The agent can then fetch or compose relevant artifacts.

The server is read-only. It does not need an absolute project path and never writes to the repository. The coding agent reviews the composed bundle and applies requested files in the active project context.

Instruction bundles include `docs/ENGINEERING_MEMORY.md`, a short template for confirmed project facts, decisions, and active constraints. `AGENTS.md` tells the host to read and verify that file in later sessions. The host owns persistence and updates; the MCP server returns the template without inspecting or writing the consuming repository. Review and merge the template with any existing project memory before applying it.

When fetching one artifact with an explicit `kind`, the ID must belong to that kind. Bundle composition emits each selected file path once, even when an agent, skill, or rule ID appears repeatedly in the request.

## Client layouts

- Portable: `AGENTS.md`, `.agents/skills/*/SKILL.md`, and `.agents/agents/*.md` role cards. MCP-capable hosts can fetch these artifacts without native agent support.
- Codex: `AGENTS.md`, `.codex/agents/*.toml`, `.agents/skills/*/SKILL.md`, and `.codex/rules/*.md`.
- Claude Code: `CLAUDE.md`, `.claude/agents/*.md`, `.claude/skills/*/SKILL.md`, and shared `.codex/rules/*.md`.
- Codex and Claude bundles can include a `UserPromptSubmit` MCP hook that calls the planner once per prompt. It adds task guidance only; it does not inspect files, run commands, or edit source. Hook trust and review are controlled by the host.

Framework-aware bundles include `docs/framework/FRAMEWORK_GUIDE.md`; language guidance is added to agent and skill instructions when selected. See [engineering roles and dynamic workflows](ENGINEERING_WORKFLOWS.md) for the cross-discipline process and portability limits.
