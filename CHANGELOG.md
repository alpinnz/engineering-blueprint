# Changelog

## Unreleased

## 4.0.7 - Adaptive architecture and ADR planning

- Add a host-evidence project architecture planner across development, verification, delivery, operations, and publishing.
- Generate stack-adaptive questions, recommendations, and complete numbered ADR proposals without repository access.

## 4.0.6 - Scope-aware workflow recommendations

- Add structured scope policies to MCP workflow recommendations and prompt context.
- Keep multi-repository workspace guidance focused on the owning repository and verified dependencies.

## 4.0.5 - Workspace coordination rules

- Add workspace-scoped Codex and Claude rules for multi-repository coordination.
- Make the generated workspace instructions link to the corresponding native rules.


## 4.0.4 - Repository baselines

- Adds a read-only Repo Baseline planner for multiple repositories with per-repository rules, module maps, and host-supplied specification checks.
- Emits native `.claude/rules/` alongside Codex rules and preserves project-authored `AGENTS.md` during baseline planning.
- Checks host-supplied module locations and document contents, labels explicit draft specs, and links specifications across repositories in one baseline request.
- Plans a workspace root for collections of repositories and short scoped instructions in confirmed module directories.

## 4.0.3 - Documentation and MCP interoperability

- Keeps stdio framing bounded per request, reports oversized frames, and resumes on the next line; malformed JSON-RPC request shapes now receive protocol errors.
- Validates MCP tool arguments and advertised structured outputs at runtime, and rejects unsupported schema keywords.
- Adds focused bundle summaries and path selection, reducing the default portable bundle's measured JSON result from about 44 KiB to 6 KiB when summary is requested.
- Adds a pinned MCP Inspector interoperability check for legacy and modern tools, resources, and prompts.
- Maps host-supplied changed paths to documentation review suggestions and adds draft PRD, NFR, ADR, and runbook templates.
- Adds a hash manifest to composed bundles and uses an optional baseline to distinguish toolkit changes from user edits and conflicts.
- Provides structured planner results and output schemas while retaining readable text results.
- Adds a read-only bundle upgrade plan with content hashes and explicit review for changed files.
- Maps host-supplied documentation references to required evidence without claiming verification.
- Accepts MCP `2026-07-28` discovery and per-request metadata for the existing stdio capabilities while retaining the legacy initialize handshake.
- Adds a read-only documentation planner for draft initialization, review, and audit from host-supplied evidence while preserving existing files.
- Selects implementation for explicit review-and-fix requests while keeping review-only prompts in review mode.
- Avoids irrelevant database, quality, API, and web-only frontend guidance when task wording or framework routes do not support it.
- Improves English and Indonesian migration, retry, performance, and accounting task selection.

- Routes MCP and JSON-RPC work to backend guidance, general APIs to contract guidance, explicit REST APIs to REST guidance, and path traversal to security guidance, with packaged prompt regressions.
- Separates workflow planning, prompt context, artifact catalog, bundle composition, and MCP tools/resources/prompts into focused TypeScript modules with matching unit tests.
- Removes duplicate MCP setup files and the one-use internal barrel, combines release metadata checks, and packages only the compiled runtime.
- Adds a TypeScript watch command and reuses one clean step for watch and build.
- Centralizes package asset paths so toolkit and release scripts use one runtime root.
- Migrates the MCP server, toolkit core, release scripts, and regression tests to strict TypeScript, with a compiled executable and explicit adapter contracts.
- Adds a host-owned project memory template to instruction bundles for reviewed context across sessions.
- Removes unresolved framework placeholders and redundant wording from generated guidance.
- Shares workflow signals with the prompt hook so recognized development tasks receive the same guidance.
- Selects migration specialists and data protection phases only for the affected domains.
- Accepts omitted tool argument objects and responds to malformed stdio JSON with a parse error.
- Keeps explicit artifact kinds authoritative and removes duplicate paths from composed bundles.
- Refines workflow selection so design references and ambiguous TypeScript paths do not add unrelated plan or frontend guidance.
- Keeps framework context available without forcing workflow domains, and reports task and path selection evidence.
- Adds regression testing guidance to implementation, debugging, and migration workflows.
- Restores focused planner tests and exercises workflow selection through the packaged MCP smoke test.

## 4.0.1 â€” Rename npm package

- Publishes this MCP toolkit as `engineering-blueprint`.
- Deprecates `create-engineering-blueprint` after the new package is published, with migration guidance.

## 4.0.0 â€” Cross-client agent toolkit

- Makes the npm MCP server the package's only consumer-facing interface.
- Provides shared engineering instructions, selectable agents and skills, reusable rules, and framework- and language-aware guidance.
- Adds dynamic task workflows and specialist roles across product slicing, frontend, backend, APIs, databases, mobile, DevOps, security, performance, reliability, and quality.
- Adds provider-neutral portable artifacts, custom-framework fallback guidance, and prompt-submit automation for supported MCP clients.
- Organizes the toolkit core separately from the MCP adapter while keeping MCP as the package interface.
- Separates MCP request/response handling from the stdio transport and scopes client state to a protocol instance.
- Caches immutable profile and rule catalogs at startup to avoid repeated filesystem scans during MCP requests.
- Restricts the published package to one MCP executable and blocks public JavaScript subpath exports.
- Adds a small client-adapter factory to centralize portable, Codex, and Claude output formats without inheritance layers.
- Adds read-only MCP artifact discovery and composition, with opt-in native client hooks.
- Keeps MCP artifact discovery and bundle composition read-only; consuming clients apply reviewed files in project context.
- Exposes the toolkit through the npm MCP executable.
- Removes the repository's test suite; verification now covers formatting, syntax, and package contents.
- Requires Node.js 22 or later and has no runtime npm dependencies.

This is a major release with a toolkit-only package interface.
