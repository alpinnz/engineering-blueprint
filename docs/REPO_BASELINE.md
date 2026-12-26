# Repo Baseline

`blueprint_plan_repo_baseline` plans a workspace baseline and repository-local Codex and Claude instructions for up to 20 repositories in one call. The MCP server does not locate, inspect, or write those directories. The coding host supplies inventories, reviews proposed changes, and applies them within the intended workspace or repository.

Pass optional `workspace: { "id": "example-workspace", "existingFiles": [], "inventoryComplete": true }` when a directory contains multiple independent repositories. The workspace proposal contains a concise `AGENTS.md`, `CLAUDE.md`, client-specific `.codex/rules/workspace.md` and `.claude/rules/workspace.md`, and a `docs/REPO_BASELINE.md` repository map. Workspace rules keep each task in one owning repository by default, map files to the requested outcome, and require verified evidence or explicit user scope before expanding across repositories. The host applies them in the workspace directory, while each repository keeps its own implementation baseline and Git state.

For each repository, supply a unique `id`, confirmed `framework` and `language` when known, module paths and descriptions, each module's relevant spec paths, a `documentPaths` inventory, and existing baseline file paths with contents when available. Set per-repository `rules` when the repositories have different domains. Optional `directoryPaths` confirms module locations. Optional `documentContents` lets the planner report empty content and explicitly declared draft status without returning document contents. Set `inventoryComplete: true` only after checking every proposed target path and relevant spec path. The server uses only the host-supplied evidence; it does not judge whether a specification is correct or approved.

A module can reference a document in another repository in the same request with `externalSpecs: [{ "repositoryId": "example-api", "path": "docs/features/billing/spec.md" }]`. The result reports the source repository and whether that document was present in its inventory. A repository outside the request receives `repository-not-in-request` rather than a claimed check.

```json
{
  "repositories": [
    {
      "id": "example-api",
      "framework": "express",
      "language": "typescript",
      "modules": [
        {
          "path": "src/billing",
          "description": "Billing API and domain logic.",
          "specs": ["docs/features/billing/spec.md"]
        }
      ],
      "documentPaths": ["docs/features/billing/spec.md"],
      "existingFiles": [],
      "inventoryComplete": false
    }
  ],
  "clients": ["codex", "claude"],
  "detail": "summary"
}
```

The tool composes root `AGENTS.md`, `CLAUDE.md`, client rules, selected agents and skills, framework guidance, project memory, and `docs/REPO_BASELINE.md`. It also proposes short `AGENTS.md` and `CLAUDE.md` files inside each module confirmed by `directoryPaths`; project-authored module instructions are preserved. The repository map records confirmed local and cross-repository document paths and labels documents whose supplied content explicitly declares draft status. Hooks and MCP client configuration are opt-in through `include: ["hooks"]`; review existing settings before adding them. For large inventories, request `detail: "summary"` first and then request full proposals for review.

Each repository result includes file operations, preserved paths, specification checks, an `instructionCheck`, and a version 1 manifest. Save the reviewed manifest in the host's setup record for later three-way upgrade classification. An existing project-authored `AGENTS.md` is preserved; `instructionCheck: "link-project-instructions"` asks the host to add a reference to `docs/REPO_BASELINE.md` without replacing project rules. Review an existing `CLAUDE.md` before changing it. Avoid copying global home instructions into every repository without reviewing their relevance.
