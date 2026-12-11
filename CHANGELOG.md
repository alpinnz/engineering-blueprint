# Changelog

## 4.0.0 — Cross-client agent toolkit

- Makes the npm MCP server the package's only consumer-facing interface.
- Provides shared engineering instructions, selectable agents and skills, reusable rules, and framework- and language-aware guidance.
- Adds dynamic task workflows and specialist roles across product slicing, frontend, backend, APIs, databases, mobile, DevOps, security, performance, reliability, and quality.
- Adds provider-neutral portable artifacts, custom-framework fallback guidance, and prompt-submit automation for supported MCP clients.
- Separates the importable toolkit library from the MCP transport adapter and exposes a package-root API.
- Adds read-only MCP artifact discovery and composition, with opt-in native client hooks.
- Keeps MCP artifact discovery and bundle composition read-only; consuming clients apply reviewed files in project context.
- Exposes the toolkit through the npm MCP executable.
- Removes the repository's test suite; verification now covers formatting, syntax, and package contents.
- Requires Node.js 22 or later and has no runtime npm dependencies.

This is a major release with a toolkit-only package interface.
