# Engineering Blueprint Agent Toolkit

A provider-neutral engineering toolkit for MCP-connected coding agents. It supplies task-aware workflows, specialist roles, reusable skills and rules, curated framework profiles, custom-stack fallback guidance, and optional client hooks.

## Connect the MCP server

Add this server to your MCP client's configuration:

```json
{
  "mcpServers": {
    "engineering-blueprint": {
      "command": "npx",
      "args": [
        "--yes",
        "--package",
        "create-engineering-blueprint@latest",
        "engineering-blueprint-mcp"
      ]
    }
  }
}
```

Once connected, the server instructions tell compatible agents to inspect the active repository and select a task-specific workflow automatically. For example, implementing a React + TypeScript screen from a design selects product and frontend perspectives, feature-slicing and accessibility skills, and relevant frontend rules.

The server does not need a project path and does not read or write repository files. The coding agent discovers framework, language, Git provider, design system, APIs, and available checks from the active repository, then passes confirmed context to the planner. Unknown frameworks and languages use evidence-first fallback guidance.

Portable `AGENTS.md`, skill folders, and role cards provide the shared baseline. Codex and Claude can also receive native files and an optional prompt hook that selects a workflow automatically. Other AI hosts can use the MCP catalog when they support MCP; automatic hook invocation depends on each host's capabilities and trust settings.

## Catalog and authoring

- [MCP server and available tools](mcp-server/README.md)
- [Agents, skills, rules, and client artifact layout](cross-client/README.md)
- [Engineering roles and dynamic workflows](docs/ENGINEERING_WORKFLOWS.md)
- [Framework profile authoring](docs/PROFILE_AUTHORING.md)
- [Cross-platform MCP configuration](docs/CROSS_PLATFORM.md)

## Development and releases

- Node.js 22 or later; no runtime npm dependencies.
- `npm run mcp` starts the MCP server over stdio.
- `npm run verify` checks formatting, syntax, and package contents.
- `npm pack --dry-run` previews the npm package contents.

See [Contributing](CONTRIBUTING.md), [release requirements](docs/RELEASE_REQUIREMENTS.md), and [changelog](CHANGELOG.md).
