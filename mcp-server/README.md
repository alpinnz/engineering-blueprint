# Engineering Blueprint MCP Catalog

The optional read-only MCP server exposes the agent toolkit catalog. It lets a client list artifacts, read one artifact, and compose a bundle before installing it. The primary install path is the npm `setup` command.

## Run from npm

After an MCP-enabled package version is published, configure a client with:

```json
{
  "mcpServers": {
    "engineering-blueprint": {
      "command": "npx",
      "args": ["--yes", "--package", "create-engineering-blueprint@latest", "engineering-blueprint-mcp"]
    }
  }
}
```

For repeatable team setups, pin a reviewed version rather than `latest`. The current npm-published `3.4.0` predates this agent-toolkit release and does not include `engineering-blueprint-mcp`; publish the next release before using the npx configuration.

## Run from a local checkout

```bash
node mcp-server/server.mjs
```

For local MCP clients, configure `command: node` and the absolute path to `mcp-server/server.mjs`. No runtime npm dependencies or remote server are required.

## MCP interfaces

- `blueprint_list_artifacts`: list instructions, agents, skills, rules, framework guides, and optional hooks.
- `blueprint_get_artifact`: read one selected artifact.
- `blueprint_compose_bundle`: return proposed file paths and contents for a chosen client, framework, and language. It never writes to a project.
- `compose_engineering_package` prompt: guide selection and bundle composition.

For example, request a React + TypeScript bundle with `agents: ["reviewer"]` and `skills: ["testing-strategy"]`. Add `hooks` to the `include` array only when requested. Shared general rules come from the versioned `.codex/rules/` files; the selected framework and language add focused guidance. Repository-specific instructions are not copied into generated projects.

## Safety

MCP composition is read-only. Use `npx create-engineering-blueprint@latest setup ...` to preview and install the package. The optional hooks use the configured MCP connection to add framework guidance after edits; they do not execute project scripts, format files, run tests, or block edits. They are guidance, not enforcement.
