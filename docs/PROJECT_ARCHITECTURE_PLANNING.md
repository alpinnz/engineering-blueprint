# Adaptive Project Architecture Planning

`blueprint_plan_project_architecture` plans technical architecture across the project lifecycle: discovery, design, implementation, verification, delivery, operation, and package publishing when applicable. The MCP server does not inspect or write a consuming repository. The host supplies confirmed stack, capability, evidence, ADR inventory, and owner decisions.

## Adaptive behavior

Each repository declares capabilities such as `api`, `browser-ui`, `persistent-data`, `deployable-service`, and `publishable-package`. The planner includes only relevant aspects, then checks supplied evidence for scope, runtime, architecture, contracts, data, interface, security, configuration, testing, performance, deployment, observability, release, and publishing. A confirmed evidence entry suppresses the question for that aspect; draft, unknown, or missing evidence produces a focused stack-aware question. Recommendations remain tied to evidence and the repository's existing boundaries.

The lifecycle is staged:

1. **Discover:** scope, stack, ownership, and current architecture.
2. **Design:** module boundaries, contracts, data, UI, security, and configuration as applicable.
3. **Implement:** preserve the selected boundaries and generated-source ownership.
4. **Verify:** run focused test, security, and measured performance checks.
5. **Deliver:** deploy or publish using the repository's actual pipeline.
6. **Operate:** define observability and recovery for deployable services and background jobs.

The planner does not infer capabilities from dependency names alone. The host confirms whether dependencies are used and which repository owns a responsibility.

## Evidence and scope

Pass each evidence item with an aspect, repository-relative source path, status (`confirmed`, `draft`, or `unknown`), and a concise summary. Mark architecture templates and unapproved decisions as `draft`. Include the complete `docs/adr/` path inventory before requesting numbered ADR output. When another decision directory exists, the result asks whether it is historical or should be linked; it does not move or duplicate old records.

The host selects repositories in scope. Use a single repository for a repository-level review. Include multiple repositories only for an explicitly requested workspace architecture or a verified cross-repository contract. Keep each repository's commands, tests, Git operations, and ADR sequence separate.

## Decision records

Pass each concrete decision with its context, decision drivers, options and trade-offs, selected decision, consequences, verification, review trigger, and evidence paths. The planner returns one complete Markdown proposal per decision under:

```text
docs/adr/NNNN-{aspect}-{decision}.md
```

For example, `docs/adr/0026-runtime-node-version-policy.md`. The planner increments from the highest existing number in the host-supplied inventory. If inventory is incomplete, it blocks ADR numbering rather than risk a collision.

Use `status: "proposed"` until an owner approves the decision. `status: "accepted"` requires explicit approval evidence from the host. The MCP server cannot approve decisions. Record changed decisions as new ADRs and mark older records Superseded; keep historical files intact.

## Example input

```json
{
  "architecture": {
    "projectName": "Aqilova FMS",
    "repositories": [
      {
        "id": "fms-backend",
        "kind": "service",
        "stack": ["Express", "Node.js", "TypeScript"],
        "capabilities": ["api", "persistent-data", "deployable-service", "authentication"],
        "evidence": [
          {
            "aspect": "runtime",
            "path": "package.json",
            "status": "confirmed",
            "summary": "Manifest declares the runtime and scripts."
          },
          {
            "aspect": "architecture",
            "path": "docs/architecture/ARCHITECTURE.md",
            "status": "draft",
            "summary": "Document has unresolved owner-input sections."
          }
        ],
        "adrPaths": ["docs/adr/0025-idempotent-database-seeders.md"],
        "adrInventoryComplete": true,
        "decisionDirectories": ["docs/adr", "docs/architecture/decisions"]
      }
    ],
    "decisions": []
  }
}
```

The result contains applicable aspects, lifecycle stages, evidence status, only the unresolved questions, stack-specific recommendations, ADR drafts, and any blocked decisions.
