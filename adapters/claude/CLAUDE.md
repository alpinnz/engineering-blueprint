@AGENTS.md

# Claude Code adapter — {{PROJECT_NAME}}

The canonical engineering rules are in `AGENTS.md` (imported above). Do not maintain a second policy here.
For {{FRAMEWORK}} tasks, consult `docs/framework/FRAMEWORK_GUIDE.md` and `docs/framework/TUNING_LOOP.md`.
For handoffs, consult `docs/engineering/CONTEXT_RETENTION.md` and the latest verified iteration log.
Never assume a prior Claude/Codex/Cursor chat is available; reconstruct context from versioned files and code.
