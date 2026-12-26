# Engineering Blueprint Agent Toolkit

A provider-neutral engineering toolkit for MCP-connected coding agents. It supplies task-aware workflows, specialist roles, reusable skills and rules, curated framework profiles, custom-stack fallback guidance, a reviewable project memory template, and optional client hooks.

## Connect the MCP server

Add this server to your MCP client's configuration:

```json
{
  "mcpServers": {
    "engineering-blueprint": {
      "command": "npx",
      "args": ["--yes", "--package", "engineering-blueprint@4.0.7", "engineering-blueprint-mcp"]
    }
  }
}
```

Once connected, the server instructions tell compatible agents to inspect the active repository and select a task-specific workflow automatically. For example, implementing a React + TypeScript screen from a design selects product and frontend perspectives, feature-slicing and accessibility skills, and relevant frontend rules.

The server does not need a project path and does not read or write repository files. The coding agent discovers framework, language, Git provider, design system, APIs, and available checks from the active repository, then passes confirmed context to the planner. Unknown frameworks and languages use evidence-first fallback guidance.

Portable `AGENTS.md`, skill folders, and role cards provide the shared baseline. Codex and Claude can also receive native files and an optional prompt hook that selects a workflow automatically. Other AI hosts can use the MCP catalog when they support MCP; automatic hook invocation depends on each host's capabilities and trust settings.

The npm package is `engineering-blueprint`; pin `engineering-blueprint@4.0.7` for reproducible setups. The previous package, `create-engineering-blueprint`, is deprecated with a migration notice.

## Catalog and authoring

- [MCP server and available tools](docs/MCP_SERVER.md)
- [Toolkit structure and client artifact layout](docs/CLIENT_ARTIFACTS.md)
- [Repo Baseline for Codex and Claude across repositories](docs/REPO_BASELINE.md)
- [Adaptive project architecture and ADR planning](docs/PROJECT_ARCHITECTURE_PLANNING.md)
- [Engineering roles and dynamic workflows](docs/ENGINEERING_WORKFLOWS.md)
- [Framework profile authoring](docs/PROFILE_AUTHORING.md)
- [Cross-platform MCP configuration](docs/CROSS_PLATFORM.md)
- [Documentation workflow](docs/DOCUMENTATION_WORKFLOW.md)
- [Bundle upgrade guidance](docs/CLIENT_ARTIFACTS.md#review-a-bundle-upgrade)

## Development and releases

- MCP host requirement: Node.js 22 or later, with no runtime npm dependencies. This applies only to running the MCP server; connected repositories can use any stack supported by their own evidence.
- From a checkout, run `npm ci --ignore-scripts`, then `npm run build` and `npx --yes --package . engineering-blueprint-mcp` from the repository root to start the same MCP executable used by clients.
- `npm run watch` recompiles TypeScript into `dist/` when source changes; restart a running MCP client process to load the new executable.
- `npm run verify` checks formatting, strict TypeScript types, unit tests, and package contents.
- `npm pack --dry-run` previews the npm package contents.

See [Contributing](CONTRIBUTING.md), [release requirements](docs/RELEASE_REQUIREMENTS.md), and [changelog](CHANGELOG.md).
