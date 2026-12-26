# Engineering Roles and Dynamic Workflows

Engineering Blueprint is a reusable engineering toolkit for MCP-capable coding agents. It supports repositories on GitHub, Bitbucket, GitLab, and other Git hosts because the core guidance is provider-neutral. The MCP server itself does not access remotes; the AI host must have the relevant provider tools and permissions for pull requests, issues, pipelines, or other remote operations.

## Automatic task flow

When an MCP client connects, the server provides instructions to:

1. Inspect project `AGENTS.md`/`CLAUDE.md` instructions, relevant manifests, changed files, and the repository's current conventions.
2. Identify confirmed language, framework, runtime, UI system, API and data boundaries, CI, containers, deployment target, and Git provider when relevant. Do not infer a provider or toolchain from the framework name alone.
3. Call `blueprint_plan_workflow` with the task plus confirmed context and changed paths.
4. Load only the roles, skills, and rules returned by the planner. Use roles as specialist perspectives; start subagents only when the host supports them and parallel work helps.
5. Implement in the order returned by the plan, use repository-configured checks, and report only observed results.

The planner is deterministic signal matching over the user request and supplied paths. Its response includes `selectionEvidence` so the host can see which task and path signals selected the workflow domains. Framework, language, and Git provider are passed as context; their names alone do not force a workflow domain. The phases are a suggested sequence that the host adjusts to repository evidence. The host remains responsible for inspecting source and correcting the plan when evidence changes.

Each workflow includes a `scopePolicy`: default to one requested outcome in the active repository; include only required behavior, verified correctness or compatibility fixes, and focused checks; exclude adjacent work by default. Expand only when the user asks or repository evidence proves the extra change is required. Read another repository only to verify an explicit dependency or contract, and explain any cross-repository edit. If essential scope is unclear, ask one focused question; otherwise state the bounded assumption. Before completion, tie each changed file to the requested outcome and inspect the diff for unrelated work.

Implementation and debugging workflows include focused regression testing when practical. Path hints supplement task wording; ambiguous JavaScript and TypeScript paths alone do not imply frontend work. Explicit MCP and JSON-RPC tasks, or paths under an `mcp/` directory, select backend guidance. General API tasks select contract guidance; explicit REST or OpenAPI tasks select REST guidance. Path traversal and security-related injection tasks select security guidance.

## Work modes

| Mode      | Typical requests                             | Workflow focus                                                                                                 |
| --------- | -------------------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| Implement | Feature, bug fix, UI slice, API endpoint     | Inspect current behavior, define acceptance conditions, implement a vertical slice, verify and review the diff |
| Plan      | Architecture proposal, design, decomposition | Trace boundaries and callers, compare trade-offs, produce staged work without editing                          |
| Review    | Code review, audit, security review          | Inspect the full diff, report only evidence-backed findings with file references                               |
| Debug     | Bug, incident, failing behavior              | Reproduce, find the earliest violated invariant, fix the root cause, verify                                    |
| Migrate   | Schema/API upgrade, data conversion          | Map consumers and data, stage compatible rollout, protect backfills and rollback                               |
| Deliver   | Docker, CI/CD, deployment, release           | Inspect build and runtime path, protect secrets, apply least privilege and reversible rollout                  |

## Specialist perspectives

| Role                 | Scope                                                                        |
| -------------------- | ---------------------------------------------------------------------------- |
| Architect            | Module boundaries, dependency direction, state ownership, system trade-offs  |
| Product engineer     | Requirements, user journeys, acceptance criteria, vertical feature slicing   |
| Frontend engineer    | Web UI, responsive composition, state and loading/error/empty states         |
| Mobile engineer      | Native and cross-platform mobile UI, navigation, lifecycle, permissions      |
| Backend engineer     | Domain behavior, persistence, authorization, transactions, failures          |
| API engineer         | REST/GraphQL contracts, validation, compatibility, pagination, idempotency   |
| Database engineer    | Schema, constraints, indexes, transactions, migrations, backfills            |
| Platform engineer    | Docker, CI/CD, cloud and infrastructure delivery, deployment, rollback       |
| Security reviewer    | Trust boundaries, authorization, input validation, secrets, unsafe execution |
| Performance engineer | Measured latency, profiles, query plans, rendering and memory bottlenecks    |
| Reliability engineer | Timeouts, cancellation, retries, observability, incident recovery            |
| Quality engineer     | Behavior-focused verification and test strategy                              |
| Code reviewer        | Correctness, regressions, maintainability, actionable findings               |

Specialist perspectives can overlap. The planner selects several when the task crosses boundaries, such as a UI change backed by an API and schema migration. It does not require a separate AI agent for each role.

## Skills

The catalog includes repository discovery, implementation planning, feature slicing, frontend engineering, accessibility review, backend engineering, REST API design, API compatibility, database changes, container and delivery, security review, performance investigation, production readiness, debugging, architecture review, code review, code style, and testing strategy.

Skill descriptions explain when to load the detailed instructions. The MCP planner returns a focused subset for each task so a client does not need to load the whole catalog into every prompt.

## Frameworks and languages

Curated profiles currently cover common frontend, backend, and cross-platform stacks. Any other framework, language, runtime, database, cloud, or UI library can still be passed as context. The server composes a generic guide that requires the coding agent to verify actual manifests, source, configured tools, and official documentation instead of rejecting the stack or fabricating conventions.

For a monorepo, inspect the package being changed and pass its framework and language. Do not apply one profile to unrelated packages.

## Host automation and portability

- **MCP-capable hosts:** receive a provider-neutral planner, artifact tools, and server instructions. Hosts that honor MCP initialization instructions can select the planner automatically; otherwise a relevant skill or host-specific hook must trigger it.
- **Codex and Claude Code:** bundles can include their native agents and skills plus an optional `UserPromptSubmit` MCP hook. The hook sends the submitted task to the planner once per prompt and injects only a compact workflow. It does not inspect project files, run project commands, or write files.
- **Prompt selection:** the hook uses the planner's task signals and any paths supplied by the host. Recognized development tasks receive the selected workflow; prompts without a development signal receive no added context. This heuristic can miss ambiguous requests, so the host can call the planner directly when repository evidence makes the task clear.
- **Other hosts:** use the portable `AGENTS.md`, `.agents/skills`, role cards, and MCP artifact tools when supported. Hooks and native agent formats differ by product; there is no universal hook schema.
- **Trust:** native hooks may require review or explicit trust by the AI host. When composing a bundle, merge hook entries with existing client configuration; do not replace user settings blindly.

Automatic selection reduces repeated setup and manual tool calls where the host supports it. It cannot guarantee problem-free development: correctness still depends on repository evidence, available tools, project checks, review, and the decisions made by the host model.
