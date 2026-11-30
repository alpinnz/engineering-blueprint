# Integrating Existing AI Coding-Agent Instructions

## Existing file protection

The injector **never overwrites** preexisting, untracked or manually edited `AGENTS.md`, `CLAUDE.md`, `GEMINI.md`, `.cursor/rules/*.mdc`, or any other native adapter. A protected file may contain different organizational policies; a human needs to reconcile it with the canonical documentation.

If `AGENTS.md` already exists, merge these pointers manually after review:

```markdown
## Shared engineering baseline
Read `docs/README.md`, `docs/architecture/ARCHITECTURE.md`,
`docs/framework/FRAMEWORK_GUIDE.md`, `docs/engineering/SECURITY.md`,
`docs/engineering/AI_TOOLS.md`, and applicable feature specs.
Source, tests, approved requirements, and ADRs take precedence over draft TODOs.
Record only verified iteration outcomes in `docs/engineering/ITERATION_LOG.md`.
```

## Tool-specific precedence and duplication

- **Claude Code**: if `CLAUDE.md` already exists, explicitly import `@AGENTS.md` near the top or manually reconcile its instructions. Some Claude Code versions/settings may load `AGENTS.md` directly when `CLAUDE.md` is absent. Do not assume both load automatically.
- **Gemini CLI**: use the documented `@./AGENTS.md` import in `GEMINI.md`; check that the import is allowed by workspace settings.
- **Cursor/Windsurf/Cline/Copilot**: some versions also load `AGENTS.md`. Native adapters here contain only short pointers to avoid competing policies.
- **Aider**: start with `aider --read AGENTS.md` (and feature docs when relevant); Aider does not automatically inherit another tool's session context.
- **Unknown agents**: paste the bootstrap prompt in `AI_TOOLS.md` and attach/refer to `AGENTS.md` and relevant project files.

Review active instruction sources in each tool's UI/CLI after injection. Tool settings, user-level instructions and organizational policies may affect instruction precedence. A repository adapter cannot override those settings.
