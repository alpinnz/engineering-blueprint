# Cross-platform setup

The Engineering Blueprint Agent Toolkit runs on Windows, macOS, and Linux with Node.js 22 or later. It uses Node.js filesystem APIs and has no runtime npm dependencies.

## Preview and install

Run setup from the target project root or pass an explicit path:

```sh
npx create-engineering-blueprint@latest setup --framework react --language typescript
npx create-engineering-blueprint@latest setup --target ./my-app --framework go --clients codex --apply
```

The first command prints a plan and makes no changes. `--apply` creates missing toolkit files. Existing files are preserved unless `--force --apply` is supplied.

PowerShell example:

```powershell
npx create-engineering-blueprint@latest setup --target 'D:\Projects\my-app' --framework react --language typescript --apply
```

POSIX shell example:

```sh
npx create-engineering-blueprint@latest setup --target "$HOME/projects/my-app" --framework go --clients codex --apply
```

Framework profiles are selected explicitly. For a monorepo, choose the package root that should receive the selected guidance.
