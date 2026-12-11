# Engineering Blueprint MCP Server

The npm package exposes its agent toolkit through this read-only MCP server. The server lists artifacts, reads selected guidance, and composes bundles for a coding agent to review in the active project context.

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

- `blueprint_list_artifacts`: discover instructions, agents, skills, rules, framework guides, and hooks.
- `blueprint_get_artifact`: read one artifact with optional framework and language context.
- `blueprint_compose_bundle`: return selected client paths and contents without writing them.
- `blueprint_hook_guidance`: provide concise framework guidance to an optional client hook.
- `blueprint_list_profiles`, `blueprint_list_rules`, `blueprint_get_rule`, and `blueprint_get_framework_guide`: inspect framework and policy sources.

Example request: compose a React + TypeScript bundle with `agents: ["reviewer"]` and `skills: ["testing-strategy"]`. Include hooks only when requested. The coding agent reviews the proposed bundle and applies it within the project context.

## Safety

The server is read-only. It does not take a target directory, inspect project files, run project scripts, or write to the repository. Optional hooks provide guidance only.
