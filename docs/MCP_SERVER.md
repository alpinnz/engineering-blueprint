# Engineering Blueprint MCP Server

The package exposes its engineering toolkit only through this read-only MCP server. Its initialization instructions guide compatible agents to inspect the active repository and select a task-specific workflow automatically.

Node.js is required only to run the MCP server. It does not limit the languages, runtimes, frameworks, or Git providers of repositories the toolkit can guide; the host should identify those from repository evidence.

The MCP protocol adapter in `src/mcp/protocol.ts` translates protocol requests into toolkit operations. `src/mcp/server.ts` owns the stdio transport and package startup. Both compile to `dist/src/mcp/` for the published executable. Neither module writes to a consuming repository.

## Configure an MCP client

```json
{
  "mcpServers": {
    "engineering-blueprint": {
      "command": "npx",
      "args": [
        "--yes",
        "--package",
        "engineering-blueprint@4.0.2",
        "engineering-blueprint-mcp"
      ]
    }
  }
}
```

The published package is `engineering-blueprint@4.0.2`; use the reviewed version for reproducible team configuration. The old `create-engineering-blueprint` package is deprecated with migration guidance. The configuration needs no project path or project-specific file access.

## Run from a checkout

From the repository root, test the current checkout through its npm package executable:

```bash
npm ci --ignore-scripts
npm run build
npx --yes --package . engineering-blueprint-mcp
```

For a client pointed at a source checkout, keep the same npm/npx interface and use the absolute checkout path as the package argument. The server communicates over stdio and has no runtime npm dependencies.

## Available tools

- `blueprint_plan_workflow`: select task mode, engineering areas, specialist perspectives, skills, rules, and ordered workflow phases. Pass repository facts discovered by the host; the server never scans the project.
- `blueprint_list_artifacts`: discover instructions, roles, skills, rules, framework guides, and hooks.
- `blueprint_get_artifact` with `id: "project-memory"` and `kind: "instructions"` returns the project memory template. Instruction bundles also include it for host-owned, reviewable context across sessions.
- `blueprint_get_artifact`: read one artifact with optional framework and language context.
- `blueprint_compose_bundle`: return portable or client-specific file paths and contents without writing them.
- `blueprint_list_profiles`, `blueprint_list_rules`, `blueprint_get_rule`, and `blueprint_get_framework_guide`: inspect framework and policy sources. Unknown framework names receive generic evidence-first guidance.

Tools with optional inputs accept calls without an `arguments` object. Malformed JSON sent to the stdio server receives a JSON-RPC parse error, and the server continues accepting subsequent requests.

Example: for “implement a React + TypeScript screen from this design,” the planner selects product and frontend perspectives, feature-slicing and accessibility skills, and frontend rules. For an unlisted framework it tells the coding agent to verify the actual project and official framework documentation.

## Provider and safety boundaries

The server does not take a target directory, inspect project files, call GitHub or Bitbucket, run project scripts, or write to the repository. The host supplies repository evidence and performs authorized local or remote operations. Codex and Claude prompt hooks are optional and may require host trust review; other MCP-capable providers use the portable planner and artifact catalog.
