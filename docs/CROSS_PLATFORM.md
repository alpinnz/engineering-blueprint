# Cross-platform MCP setup

The Engineering Blueprint MCP server runs on Windows, macOS, and Linux with Node.js 22 or later. It uses stdio and has no runtime npm dependencies.

## Configure from npm

Use the same MCP configuration on each operating system:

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

For repeatable team setups, pin a reviewed package version. The server does not require a target path; ask the coding agent for the framework, language, agents, skills, and rules needed in the active project.

## Run from a source checkout

```sh
node /absolute/path/to/engineering-blueprint/mcp-server/server.mjs
```

Set the MCP client's `command` to `node` and its argument to the checkout's `mcp-server/server.mjs`. No shell-specific scripts or project path environment variables are required.
