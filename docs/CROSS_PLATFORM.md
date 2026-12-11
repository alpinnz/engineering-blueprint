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

For repeatable team setups, pin a reviewed package version. The server does not require a target path; the coding agent inspects the active package and passes confirmed framework, language, changed paths, and Git provider context to the planner.

The toolkit is provider-neutral for GitHub, Bitbucket, GitLab, and other repositories. Remote issue, pull request, and pipeline operations require the matching provider integration and permission in the AI host; this package does not call hosting APIs.

Codex and Claude can use optional native prompt hooks for automatic task planning. Other MCP-capable hosts receive the same planner and portable artifacts, but automatic loading depends on host support for MCP instructions, skills, or lifecycle hooks.

## Run from a source checkout

```sh
node /absolute/path/to/engineering-blueprint/mcp-server/server.mjs
```

Set the MCP client's `command` to `node` and its argument to the checkout's `mcp-server/server.mjs`. No shell-specific scripts or project path environment variables are required.
