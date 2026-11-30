# Multi-Agent Compatibility and Adapter Authoring

The Engineering Blueprint owns a single canonical root `AGENTS.md`; adapter files merely connect native agent rule discovery to it. The injector never installs or launches an AI tool. **One framework per injection root, multiple AI coding tools per repository.**

## Built-in tools

Run `node bin/create-engineering-blueprint.mjs tools` (source repo) or `npx create-engineering-blueprint@latest tools` (published package) to see recognized IDs and destinations. Built-in profiles cover: `codex`, `claude`, `cursor`, `copilot`, `gemini`, `windsurf`, `cline`, `roo`, `continue`, `aider`, `opencode`, and `generic`.

## Selection

```bash
npx create-engineering-blueprint@latest inject --target ./my-project --framework react --tools all
npx create-engineering-blueprint@latest inject --target ./my-project --framework react --tools claude,codex,cursor --apply
npx create-engineering-blueprint@latest inject --target ./my-project --framework go --tools portable --apply
```

Noninteractive default: `all` on a new repository; the wizard defaults to the recommended five tools. The previous tool selection is remembered for reinjection. Use `--tools portable` to generate only `AGENTS.md` and all shared/framework docs; use `generic` for tools that lack a known adapter. Tool selection does not uninstall provider tools and never deletes files.

## Add a new coding agent without modifying the CLI

Create `adapters/my-agent/tool.json`:

```json
{
  "id": "my-agent",
  "title": "My Agent",
  "description": "Project rules loaded from .my-agent/rules.md",
  "files": {
    "rules.md": ".my-agent/rules.md"
  }
}
```

Create `adapters/my-agent/rules.md` containing a *short* reference to canonical `AGENTS.md` and the framework documents. The registry is data-driven. Run `node bin/create-engineering-blueprint.mjs tools` (source repo) or `npx create-engineering-blueprint@latest tools` (published package) to confirm discovery, then preview injection, then `--apply`.

Native file paths must be verified using that agent's current official documentation. If you do not know the native format, use `files: {}` and tell the user how to manually reference `AGENTS.md` instead of guessing configuration formats. Do not include secrets, credential placeholders, provider API keys, or auto-approval switches in adapters.

## Handoff and validation

The AI can operate only when its executable, permissions and account are separately available. Run the agent's built-in instruction/source inspection to verify that `AGENTS.md` is active. Use `docs/engineering/AI_PROMPTS.md` P7 to transfer context between tools. Real test/build evidence and approved design changes must be recorded in versioned project files.

## Design philosophy

- Framework selection (15 profiles including `generic`) is independent of tool selection.
- Multiple different AI tools can work in one repository, but maintain a single policy and source of truth.
- Only inject managed documentation and adapter files; do not edit application source code.
- No external specification toolkit or AI SDK is required.

## Cross-agent source-of-truth verification

A native adapter can point to `AGENTS.md`, but loading depends on the installed tool version, active workspace and its settings. Verify the specific agent actually reads the rules. For example, `CLAUDE.md` imports `AGENTS.md` using `@AGENTS.md` rather than an OS-dependent symlink. Copilot and Cursor use their documented repository-level formats. Do not assume an adapter automatically synchronizes proprietary conversation history or vendor-specific approvals.

When handing off work, use `docs/engineering/AI_HANDOFF_TEMPLATE.md` and preserve commit IDs, implementation scope, **actual** test results and outstanding decisions.
