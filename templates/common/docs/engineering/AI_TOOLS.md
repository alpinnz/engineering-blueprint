# Multi-AI Coding Tool Compatibility — {{PROJECT_NAME}}

**Canonical source:** `AGENTS.md` (root). **Framework:** {{FRAMEWORK}} (`docs/framework/FRAMEWORK_GUIDE.md` and `TUNING_LOOP.md`). The adapters are intentionally tiny pointers, not separately authored policies. All approved design and progress state lives in versioned documentation, source code, tests, and ADRs — not private chat history.

## Supported adapters

| AI coding tool | Instruction entrypoint | How to use |
|---|---|---|
| OpenAI Codex | `AGENTS.md` | Native repository guidance; launch at project root |
| Claude Code | `CLAUDE.md` importing `@AGENTS.md` | Native import ensures canonical file is loaded |
| Cursor | `.cursor/rules/engineering-blueprint.mdc` | Always-on rule points to `AGENTS.md` |
| GitHub Copilot | `.github/copilot-instructions.md` | Repository instruction pointers; support varies by client |
| Gemini CLI | `GEMINI.md` importing `@./AGENTS.md` | Native context import |
| Windsurf Cascade | `.windsurf/rules/engineering-blueprint.md` | Workspace rule pointer; AGENTS support may overlap |
| Cline | `.clinerules/01-engineering-blueprint.md` | Workspace rule pointer; AGENTS may also be detected |
| Roo Code | `.roo/rules/01-engineering-blueprint.md` | Workspace rule pointer |
| Continue | `.continue/rules/01-engineering-blueprint.md` | Local rule pointer |
| Aider | `aider --read AGENTS.md` | Explicit read-only context; no injected config needed |
| OpenCode | `AGENTS.md` | Native repository instructions |
| Other / future agents | `AGENTS.md` + generic prompt below | Manual context injection when no native adapter exists |

**Important:** compatibility means the repository provides the documented file format or a manual bootstrap path; it does **not** install tools, authenticate providers, execute an agent, or guarantee a model will obey instructions. Verify supported paths in the actual tool version and organization settings. When multiple files are combined by an agent, the adapter MUST NOT redefine a contradictory policy.

## Bootstrap prompt for *any* coding AI

```text
You are continuing engineering work in this repository, not starting a new project.
Read AGENTS.md, docs/README.md, the existing source/tests, the relevant
architecture/ADR/security/contracts docs, and docs/framework/FRAMEWORK_GUIDE.md.
For this task, inspect the applicable docs/features/<feature>/spec.md,
plan.md and tasks.md, plus docs/engineering/ITERATION_LOG.md if present.
Treat unverified documentation as DRAFT, not implementation truth.
Report VERIFIED facts, assumptions, affected modules, security/data risks,
existing tests and approval requirements BEFORE changing code.
Follow the framework tuning loop; implement only the approved small scope.
Do not use another tool's private chat as evidence. Never expose secrets.
```

## Switching tools safely

1. Check `git status` / latest diff, commit history and relevant code/tests.
2. Read `AGENTS.md` and the relevant project/framework rules (not all docs indiscriminately).
3. Reconstruct approved requirements and feature progress from `docs/features/`.
4. Read the latest *verified* `ITERATION_LOG.md` entries and ADRs.
5. Confirm pending reviews and safety approvals **before** destructive or production operations.
6. Update affected code, tests and closest authoritative docs in the same change.

## Sync and conflict behavior

- `inject --tools all` creates every available native adapter; `--tools claude,codex,cursor` creates selected adapters; `--tools portable` creates none beyond standard `AGENTS.md`.
- The selected tool list is recorded in `.engineering/blueprint-manifest.json` and reused on later syncs unless `--tools` is specified again.
- De-selecting a tool does **not** automatically delete previously generated files; removal needs a deliberate human review.
- Existing user-owned instruction files are protected. Resolve conflicts manually; see `AGENT_INTEGRATION.md`.
- Add a future tool by creating `adapters/<id>/tool.json` in the blueprint repository and any documented native file(s). `AGENTS.md` manual bootstrap works even when no adapter exists.

## Provider and data safety

Do not inject credentials, access tokens, private environment values or production data into prompts, rule files, or AI service configuration. Obtain approval and review data policies before uploading proprietary source to any external provider. Do not automatically enable dangerous tool permissions or automatic execution modes.
