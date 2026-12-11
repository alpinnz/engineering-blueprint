# Changelog

## 4.0.0 — Cross-client agent toolkit

- Makes the npm MCP server the package's only consumer-facing interface.
- Provides shared engineering instructions, selectable agents and skills, reusable rules, and framework- and language-aware guidance.
- Adds optional read-only MCP artifact discovery and composition, with opt-in client hooks.
- Keeps MCP artifact discovery and bundle composition read-only; consuming clients apply reviewed files in project context.
- Exposes the toolkit through the npm MCP executable.
- Removes the repository's test suite; verification now covers formatting, syntax, and package contents.
- Requires Node.js 22 or later and has no runtime npm dependencies.

This is a major release with a toolkit-only package interface.
