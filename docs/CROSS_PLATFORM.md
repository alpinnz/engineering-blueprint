# Cross-platform MCP setup

The Engineering Blueprint MCP server runs on Windows, macOS, and Linux with Node.js 22 or later. This is a host requirement for the MCP server only; it does not constrain the repositories, languages, runtimes, frameworks, or Git providers it can guide. The server uses stdio and has no runtime npm dependencies.

The GitHub Actions quality matrix runs on Windows, macOS, and Linux with Node.js 22, 24, and 26. Alongside formatting, workflow regression tests, and package checks, it installs the packed npm artifact in a temporary directory, starts its stdio MCP server, and checks initialization, tool discovery, and the generated Codex and Claude MCP setup bundles. This verifies the server and generated configuration data; it does not launch the Codex or Claude desktop/CLI applications.

## Configure with npm/npx

Use the same MCP configuration on each operating system:

```json
{
  "mcpServers": {
    "engineering-blueprint": {
      "command": "npx",
      "args": [
        "--yes",
        "--package",
        "engineering-blueprint@4.0.3",
        "engineering-blueprint-mcp"
      ]
    }
  }
}
```

The npm package is `engineering-blueprint@4.0.3`; pin this reviewed version for repeatable setups. The previous `create-engineering-blueprint` package is deprecated. The server does not require a target path; the coding agent inspects the active package and passes confirmed framework, language, changed paths, and Git provider context to the planner.

The toolkit is provider-neutral for GitHub, Bitbucket, GitLab, and other repositories. Remote issue, pull request, and pipeline operations require the matching provider integration and permission in the AI host; this package does not call hosting APIs.

Codex and Claude can use optional native prompt hooks for automatic task planning. Other MCP-capable hosts receive the same planner and portable artifacts, but automatic loading depends on host support for MCP instructions, skills, or lifecycle hooks.

## Run from a source checkout

Set the MCP client's `command` to `npx` and use the checkout path as the package:

```json
{
  "mcpServers": {
    "engineering-blueprint": {
      "command": "npx",
      "args": [
        "--yes",
        "--package",
        "/absolute/path/to/engineering-blueprint",
        "engineering-blueprint-mcp"
      ]
    }
  }
}
```

This keeps source-checkout and registry setups on the same npm executable interface; only the package specifier changes.
