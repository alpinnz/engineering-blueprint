# Documentation Workflow

Engineering Blueprint can propose a small, reviewable documentation set through `blueprint_plan_docs`. The MCP server does not inspect or modify the connected repository. The host agent supplies the existing document inventory and, for review, document contents. The host verifies claims against current project evidence and applies the reviewed changes.

## Actions

| Action | Input | Result |
| --- | --- | --- |
| `init` | Optional topics and existing document paths | Draft templates only for selected paths that are absent from the supplied inventory. Existing files are preserved. |
| `update` | Existing document paths and optional contents | Review findings and evidence needed before the host proposes a diff. No replacement content is generated. |
| `audit` | Existing document paths and optional contents | Bounded checks for missing status, unresolved placeholders, and apparent unsupported verified/approved labels. |

The default `init` topics are `overview`, `architecture`, and `quality`. Optional topics are `api`, `database`, `deployment`, `prd`, `nfr`, `adr`, and `runbook`. The ADR topic creates `docs/adr/ADR_TEMPLATE.md`; a real decision still needs its own numbered record. Select topics only when the repository owns those concerns. Each proposed template is a draft with explicit evidence placeholders. Do not present the template as a verified description of the project.

## Change impact

For `update`, the host may send `changedPaths` without document contents. The planner returns `impactedDocuments` for recognized API, persistence, deployment, quality, architecture, product, decision, and runbook paths. These are review suggestions based on path patterns, not proof that the document needs an edit. The host must inspect the source change and the suggested document before changing it.

```json
{
  "action": "update",
  "changedPaths": ["src/api/routes.ts", "migrations/001-create-users.sql"]
}
```

## Evidence map

The optional `evidence` array links a selected document's required evidence item to a host-supplied source. Use the exact `requiredEvidence` text returned by the tool as `requirement` and a source path or decision reference as `source`:

```json
{
  "action": "init",
  "topics": ["api"],
  "evidence": [{
    "documentPath": "docs/contracts/API_CONTRACT.md",
    "requirement": "route or schema source",
    "source": "src/api/routes.ts"
  }]
}
```

The response lists supplied and missing references for each document. Supplied references are **not** verified by the MCP server; the host must open them and check the claim before changing a document's status.

```json
{
  "action": "init",
  "topics": ["overview", "architecture", "quality", "api"],
  "documents": [{ "path": "docs/product/PROJECT_OVERVIEW.md" }]
}
```

For `update` and `audit`, omit `topics` to review every supplied document. Supply `content` only when it is appropriate to share with the MCP server. Document paths must be relative Markdown paths below `docs/`. The tool does not follow links, inspect source, run commands, verify runtime claims, or determine whether an approval is genuine. Its findings are prompts for host-side review, not a certificate of documentation quality.

## Host workflow

1. Inspect the repository, its existing documentation, and relevant source or operational evidence.
2. Call `blueprint_plan_docs` with the intended action and only the relevant topics or documents.
3. For `init`, replace placeholders with verified facts and keep unresolved content in `DRAFT` state.
4. For `update`, compare current evidence with the existing document and prepare a focused diff. Preserve human decisions and historical records; do not overwrite existing files with a template.
5. For `audit`, verify links, factual claims, owner approvals, and freshness directly in the repository. Resolve findings with the document owner.

Keep shared documentation patterns portable. Product-specific requirements, operating procedures, and decisions belong in the consuming repository.
