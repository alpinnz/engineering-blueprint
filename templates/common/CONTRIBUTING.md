# Contributing — {{PROJECT_NAME}}

## Before starting
- Read `AGENTS.md`, the relevant feature spec, architecture guidance and security policy.
- Confirm scope, downstream dependencies and ownership before high-impact changes.
- Prefer one concern per PR; keep migration + compatibility + rollback together.

## Pull request requirements
- Purpose and linked requirement/task.
- Explanation of behavior and API/schema compatibility.
- Test evidence, including commands that ran and commands that did not run.
- Risk, rollback, security/privacy impact and documentation changes.
- Screenshots or screen recording for UX changes when appropriate.

## Code review questions
- Does this respect layering and module ownership?
- Could it break an existing consumer or persisted record?
- Are failure cases and authorization checks covered?
- Are logs safe and actionable? Does monitoring need an update?
- Is the change smaller than the problem it solves?

No fixed branch naming or commit convention is assumed; follow existing repository policy.
