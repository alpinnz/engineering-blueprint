# Architecture Decision Records

Use ADRs to preserve the reason for an important decision, including alternatives, risks and consequences. Decisions should be concise, linked from the relevant architecture or feature document, and tracked as Proposed / Accepted / Superseded.

## Workflow
1. Add a new numbered file via `npx create-engineering-blueprint@latest new-adr --target . --title "..." --apply` from the project root (after the npm package is published).
2. State the actual problem, options, decision, constraints and verification evidence.
3. Have the owner review and mark the decision Accepted.
4. If the decision changes, add a new ADR and mark the old one Superseded. Do not rewrite history silently.

Examples in `_examples/` are **not** accepted decisions for this project.
