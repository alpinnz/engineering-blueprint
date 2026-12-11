# Engineering Blueprint MCP Server

The package exposes its engineering toolkit only through this read-only MCP server. Its initialization instructions guide compatible agents to inspect the active repository and select a task-specific workflow automatically.

Node.js is required only to run the MCP server. It does not limit the languages, runtimes, frameworks, or Git providers of repositories the toolkit can guide; the host should identify those from repository evidence.

The MCP protocol adapter in `protocol.mjs` translates protocol requests into toolkit operations. `server.mjs` owns the stdio transport and package startup. Neither module writes to a consuming repository.

## Configure an MCP client

```json
{
  "mcpServers": {
    "engineering-blueprint": {
      "command": "npx",
      "args": [
        "--yes",
        "--package",
        "github:alpinnz/engineering-blueprint#master",
        "engineering-blueprint-mcp"
      ]
    }
  }
}
```

The repository currently uses an npm Git package spec because the registry's `latest` tag still points to the older 3.x package. After 4.x is published, pin its reviewed npm version for reproducible team configuration. The configuration needs no project path or project-specific file access.

## Run from a checkout

From the repository root, test the current checkout through its npm package executable:

```bash
npx --yes --package . engineering-blueprint-mcp
```

For a client pointed at a source checkout, keep the same npm/npx interface and use the absolute checkout path as the package argument. The server communicates over stdio and has no runtime npm dependencies.

## Available tools

- `blueprint_plan_workflow`: select task mode, engineering areas, specialist perspectives, skills, rules, and ordered workflow phases. Pass repository facts discovered by the host; the server never scans the project.
- `blueprint_list_artifacts`: discover instructions, roles, skills, rules, framework guides, and hooks.
- `blueprint_get_artifact`: read one artifact with optional framework and language context.
- `blueprint_compose_bundle`: return portable or client-specific file paths and contents without writing them.
- `blueprint_list_profiles`, `blueprint_list_rules`, `blueprint_get_rule`, and `blueprint_get_framework_guide`: inspect framework and policy sources. Unknown framework names receive generic evidence-first guidance.

Example: for “implement a React + TypeScript screen from this design,” the planner selects product and frontend perspectives, feature-slicing and accessibility skills, and frontend rules. For an unlisted framework it tells the coding agent to verify the actual project and official framework documentation.

## Provider and safety boundaries

The server does not take a target directory, inspect project files, call GitHub or Bitbucket, run project scripts, or write to the repository. The host supplies repository evidence and performs authorized local or remote operations. Codex and Claude prompt hooks are optional and may require host trust review; other MCP-capable providers use the portable planner and artifact catalog.
