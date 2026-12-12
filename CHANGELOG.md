# Changelog

## 4.0.1 — Rename npm package

- Publishes this MCP toolkit as `engineering-blueprint`.
- Deprecates `create-engineering-blueprint` after the new package is published, with migration guidance.

## 4.0.0 — Cross-client agent toolkit

- Makes the npm MCP server the package's only consumer-facing interface.
- Provides shared engineering instructions, selectable agents and skills, reusable rules, and framework- and language-aware guidance.
- Adds dynamic task workflows and specialist roles across product slicing, frontend, backend, APIs, databases, mobile, DevOps, security, performance, reliability, and quality.
- Adds provider-neutral portable artifacts, custom-framework fallback guidance, and prompt-submit automation for supported MCP clients.
- Organizes the toolkit core separately from the MCP adapter while keeping MCP as the package interface.
- Separates MCP request/response handling from the stdio transport and scopes client state to a protocol instance.
- Caches immutable profile and rule catalogs at startup to avoid repeated filesystem scans during MCP requests.
- Restricts the published package to one MCP executable and blocks public JavaScript subpath exports.
- Adds a small client-adapter factory to centralize portable, Codex, and Claude output formats without inheritance layers.
- Adds read-only MCP artifact discovery and composition, with opt-in native client hooks.
- Keeps MCP artifact discovery and bundle composition read-only; consuming clients apply reviewed files in project context.
- Exposes the toolkit through the npm MCP executable.
- Removes the repository's test suite; verification now covers formatting, syntax, and package contents.
- Requires Node.js 22 or later and has no runtime npm dependencies.

This is a major release with a toolkit-only package interface.
