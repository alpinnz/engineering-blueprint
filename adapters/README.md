# AI Tool Adapters

**One canonical source of truth: root `AGENTS.md` in the target project.**

Each directory contains a `tool.json` descriptor. `files` maps bundled template names to destination paths in the app. These files are only short compatibility entrypoints for each tool's native instruction loader. See [Multi-Agent Compatibility](../docs/MULTI_AGENT_COMPATIBILITY.md).

Run `node bin/create-engineering-blueprint.mjs tools` (source repo) or `npx create-engineering-blueprint@latest tools` (published package) for the current registry. To add a tool, create a new directory with an appropriate `tool.json` and (if the official tool format requires it) a native instruction template. Verify path and metadata syntax from the vendor's current documentation.

The injector does not install or run any AI tool and does not provision API keys, configuration, IDE extensions, permissions or MCP servers.
