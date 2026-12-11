# Engineering Blueprint MCP Server

The npm package exposes its engineering toolkit through this read-only MCP server. Its initialization instructions guide compatible agents to inspect the active repository and select a task-specific workflow automatically.

## Configure an MCP client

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

For reproducible team configuration, pin a reviewed package version instead of `latest`. The configuration needs no project path or project-specific file access.

## Run from a checkout

```bash
node mcp-server/server.mjs
```

Configure a local MCP client with `command: node` and the absolute path to `mcp-server/server.mjs`. The server communicates over stdio and has no runtime npm dependencies.

## Available tools

- `blueprint_plan_workflow`: select task mode, engineering areas, specialist perspectives, skills, rules, and ordered workflow phases. Pass repository facts discovered by the host; the server never scans the project.
- `blueprint_list_artifacts`: discover instructions, roles, skills, rules, framework guides, and hooks.
- `blueprint_get_artifact`: read one artifact with optional framework and language context.
- `blueprint_compose_bundle`: return portable or client-specific file paths and contents without writing them.
- `blueprint_list_profiles`, `blueprint_list_rules`, `blueprint_get_rule`, and `blueprint_get_framework_guide`: inspect framework and policy sources. Unknown framework names receive generic evidence-first guidance.

Example: for “implement a React + TypeScript screen from this design,” the planner selects product and frontend perspectives, feature-slicing and accessibility skills, and frontend rules. For an unlisted framework it tells the coding agent to verify the actual project and official framework documentation.

## Provider and safety boundaries

The server does not take a target directory, inspect project files, call GitHub or Bitbucket, run project scripts, or write to the repository. The host supplies repository evidence and performs authorized local or remote operations. Codex and Claude prompt hooks are optional and may require host trust review; other MCP-capable providers use the portable planner and artifact catalog.
