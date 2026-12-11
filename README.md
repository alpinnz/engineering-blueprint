# Engineering Blueprint Agent Toolkit

A framework-aware catalog of reusable engineering instructions, agents, skills, rules, and optional hooks for Codex and Claude Code.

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

Then ask your coding agent for a focused bundle, for example: “Give me the React + TypeScript toolkit with a code reviewer agent and the testing strategy skill.” The MCP catalog lists and composes artifacts; the coding agent reviews and applies the returned files in the project context.

The server does not need a project path and does not write files. Framework and language context are selected in the MCP request. Optional hooks add that guidance after edits without running project commands.

## Catalog and authoring

- [MCP server and available tools](mcp-server/README.md)
- [Agents, skills, rules, and client artifact layout](cross-client/README.md)
- [Framework profile authoring](docs/PROFILE_AUTHORING.md)
- [Cross-platform MCP configuration](docs/CROSS_PLATFORM.md)

## Development and releases

- Node.js 22 or later; no runtime npm dependencies.
- `npm run mcp` starts the MCP server over stdio.
- `npm run lint`, `npm test`, and `npm run smoke` validate the package.
- `npm pack --dry-run` previews the npm package contents.

See [Contributing](CONTRIBUTING.md), [release requirements](docs/RELEASE_REQUIREMENTS.md), and [changelog](CHANGELOG.md).
