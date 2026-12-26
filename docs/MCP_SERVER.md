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
      "args": ["--yes", "--package", "engineering-blueprint@4.0.7", "engineering-blueprint-mcp"]
    }
  }
}
```

The published package is `engineering-blueprint@4.0.7`; use the reviewed version for reproducible team configuration. The old `create-engineering-blueprint` package is deprecated with migration guidance. The configuration needs no project path or project-specific file access.

## Run from a checkout

From the repository root, test the current checkout through its npm package executable:

```bash
npm ci --ignore-scripts
npm run build
npx --yes --package . engineering-blueprint-mcp
```

For a client pointed at a source checkout, keep the same npm/npx interface and use the absolute checkout path as the package argument. The server communicates over stdio and has no runtime npm dependencies.

## Available tools

- `blueprint_plan_repo_baseline`: plan a Codex and Claude baseline for a workspace, its independent repositories, and confirmed modules from host-supplied inventories. Returns scoped file operations and specification checks; the host applies reviewed changes in the intended directories. See [Repo Baseline](REPO_BASELINE.md).
- `blueprint_plan_project_architecture`: plan applicable technical architecture aspects across development through delivery, with evidence-driven stack questions and complete numbered ADR proposals under `docs/adr/`. The host supplies repository evidence and owner decisions; the server never reads or writes project files. See [Adaptive Project Architecture Planning](PROJECT_ARCHITECTURE_PLANNING.md).
- `blueprint_plan_docs`: propose documentation initialization, review, or audit from host-supplied document inventory and content. See [Documentation Workflow](DOCUMENTATION_WORKFLOW.md).
- `blueprint_plan_bundle_upgrade`: compare a desired toolkit bundle with host-supplied files and return reviewable create, unchanged, and conflict operations. See [Bundle upgrade guidance](CLIENT_ARTIFACTS.md#review-a-bundle-upgrade).
- `blueprint_plan_workflow`: select task mode, engineering areas, specialist perspectives, skills, rules, ordered workflow phases, and a structured `scopePolicy`. By default it bounds work to one outcome in the active repository and names excluded work and the evidence needed to expand scope. Pass repository facts discovered by the host; the server never scans the project.
- `blueprint_list_artifacts`: discover instructions, roles, skills, rules, framework guides, and hooks.
- `blueprint_get_artifact` with `id: "project-memory"` and `kind: "instructions"` returns the project memory template. Instruction bundles also include it for host-owned, reviewable context across sessions.
- `blueprint_get_artifact`: read one artifact with optional framework and language context.
- `blueprint_compose_bundle`: return portable or client-specific file paths and contents without writing them.
- `blueprint_list_profiles`, `blueprint_list_rules`, `blueprint_get_rule`, and `blueprint_get_framework_guide`: inspect framework and policy sources. Unknown framework names receive generic evidence-first guidance.

Tools with optional inputs accept calls without an `arguments` object. Malformed JSON receives a JSON-RPC parse error, and an oversized line receives an invalid-request error. The stdio server continues accepting subsequent lines. Invalid JSON-RPC request shapes receive protocol errors; valid notifications without an `id` receive no response.

Planner tools return machine-readable `structuredContent` alongside the existing JSON text content. Their tool definitions advertise `outputSchema` so capable clients can validate the result. Text remains available for older clients.

The MCP boundary checks arguments against the schema subset used by this toolkit and checks structured results against advertised output schemas before returning them. Unsupported schema keywords fail during server startup so a future definition cannot silently bypass validation. For large bundles, request `detail: "summary"` and then fetch selected `paths` in full; see [Client Artifacts](CLIENT_ARTIFACTS.md#fetch-a-focused-bundle).

Run `npm run mcp:interop` from a checkout for independent legacy and modern protocol checks with the pinned MCP Inspector CLI. This optional check downloads the Inspector package; `npm run mcp:smoke` remains the packaged local smoke test.

The stdio adapter keeps legacy `initialize` negotiation at `2025-06-18`. It also accepts the `2026-07-28` per-request metadata form for its implemented tools, resources, and prompts, supports `server/discover`, and returns an unsupported-version error for other per-request versions. This does not add HTTP transport or MCP extensions.

Example: for â€œimplement a React + TypeScript screen from this design,â€ the planner selects product and frontend perspectives, feature-slicing and accessibility skills, and frontend rules. For an unlisted framework it tells the coding agent to verify the actual project and official framework documentation.

## Provider and safety boundaries

The server does not take a target directory, inspect project files, call GitHub or Bitbucket, run project scripts, or write to the repository. The host supplies repository evidence and performs authorized local or remote operations. Codex and Claude prompt hooks are optional and may require host trust review; other MCP-capable providers use the portable planner and artifact catalog.
