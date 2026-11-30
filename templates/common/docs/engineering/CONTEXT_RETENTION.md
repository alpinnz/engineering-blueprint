# Durable Engineering Context (Without Saving Every AI Chat)

## Capture only consequential facts
- Business decisions -> `product/PRD.md` or feature `spec.md`.
- Accepted architectural trade-offs -> `architecture/decisions/`.
- Module and integration reality -> `architecture/ARCHITECTURE.md` and contracts.
- Test/benchmark outcomes and unknowns -> `engineering/ITERATION_LOG.md`.
- Deployment knowledge -> `operations/RUNBOOK.md` and `DEPLOYMENT.md`.

## Context handoff between AI sessions
1. Identify the current task and its feature folder.
2. Read relevant `AGENTS.md`, source tests, architecture and related ADRs.
3. Confirm previous status/decisions from versioned documents (not chat memory alone).
4. Separate verified facts, hypotheses, pending approvals, and future ideas.
5. At task end, update the smallest authoritative document and link evidence.

## Multi-agent handoff (Codex ↔ Claude ↔ Cursor ↔ any tool)
- Start every new agent with the same root `AGENTS.md`, verified project docs and current Git diff/status.
- Keep current objective and acceptance criteria in feature `spec.md`; progress and pending tasks in `tasks.md`.
- Record exact test commands and outcomes in `ITERATION_LOG.md`; **NOT RUN** must not be reported as **PASS**.
- Preserve agreed architecture decisions in ADRs; update contracts and runbooks when behavior changes.
- Ask the next agent to **inspect** files first, not to assume that the previous tool's conversation is shared.
- If the tool cannot automatically load repository rules, paste the generic bootstrap prompt from `AI_TOOLS.md`.

## Hygiene
- Prefer short pointers instead of dumping the whole codebase into AI prompts.
- Keep files focused, indexed and version-controlled.
- Avoid duplicating conflicting instructions in tool-specific agent files.
- Redact secrets/private data and avoid copying full proprietary logs.
- Periodically remove stale TODOs and mark superseded decisions.
