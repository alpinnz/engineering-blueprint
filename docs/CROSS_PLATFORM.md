# Cross-Platform Engineering Blueprint (Node.js v3.1)

## Supported operating systems

| OS | Terminal | Supported command |
|---|---|---|
| Windows 10/11 (including supported LTSC installations) | PowerShell or Command Prompt | `npx create-engineering-blueprint@latest` |
| macOS Intel / Apple Silicon | Terminal, zsh, bash | `npm create engineering-blueprint@latest` |
| Linux distributions | bash, zsh, fish | `npx create-engineering-blueprint@latest` |

Requirements: **Node.js 22 or newer (Node.js 24/26 LTS preferred as of November 2026)** and npm/npx; Node itself must be compatible with the host OS. Flutter/Dart/Go/Python toolchains are needed only if you actually build or test those applications, not for injecting documentation.

The CLI uses Node `fs`, `path`, `crypto`, `readline`, `child_process` and portable JavaScript. It does not depend on Bash, PowerShell scripts, Python, Docker or platform-specific executable binaries. Its package has no third-party runtime dependencies and no install-time hooks.

## Typical workflows

```sh
# Any OS: enter an existing project root first
npx create-engineering-blueprint@latest inject --target . --apply

# Any OS: explicitly create docs-only project folder
npx create-engineering-blueprint@latest inject --target ./my-app --framework react --create-target --apply
```

Example absolute paths:

```powershell
# Windows PowerShell
npx create-engineering-blueprint@latest inject --target "D:\Projects\my-app" --framework react --apply
```

```sh
# macOS / Linux
npx create-engineering-blueprint@latest inject --target "$HOME/projects/my-app" --framework go --apply
```

Use quotes around paths containing spaces. Directory names and project titles may differ.

## Framework tuning and OS differences

The CLI reads `profiles/<framework>/profile.json` checks and invokes them via the project toolchain. On Windows Node launches package-manager command shims through the OS shell; on POSIX it uses argument-vector execution. The Go SDK, Flutter SDK, Dart, Python, pnpm, Yarn, Bun and project dependencies must be installed separately before their checks can run.

Missing check tools are skipped (not considered success); an executed failing check returns a nonzero exit code. Timeout and missing `package.json` scripts are reflected in the report. This CLI does not safely sandbox arbitrary target scripts.

## CI verification

The source GitHub Actions workflow is configured to test Node 22/24/26 on Windows/macOS/Linux, including an installed-tarball smoke test. These are **CI configurations**, not a claim that they have run successfully on all three platforms. Some platform/toolchain combinations are inherently environment-specific, so tests should also be run on your actual release machine before publishing.

## Backward compatibility and migration

Keep `.engineering/blueprint-manifest.json` and all generated docs. The Node CLI can reuse the manifest from Python v1.0/v1.1 and safely adopt unchanged files. The legacy Python generator has been removed from the source and is not required at runtime. Do not use two generator versions concurrently on the same target.

## Interactive wizard presets

The numeric-choice wizard is implemented in Node's standard library (`readline/promises`), so no terminal-native binaries, interactive npm dependencies, or separate Windows/macOS/Linux scripts are required. Users choose an existing repository, a **docs-only** new repository, or update; then target, framework, AI agent adapters, preset, and explicit apply confirmation.

All presets install the full docs baseline. `--preset docs|standard|team` supports unattended setup. `standard` generates a baseline repository evidence audit (only if absent); `team` additionally installs a docs CI template. The audit is a report of observed repository signals, not a validation of application behavior, and no application tests execute as part of wizard setup.

## v3 reusable settings, status and validation

`--config ./blueprint.config.json` provides a reusable cross-platform configuration. Relative `target` paths are resolved against the **current terminal working directory**, not the JSON file location. The config is never auto-loaded, and cannot set `--apply` or `--execute`.

Read-only project maintenance works identically on every OS:

```sh
npx create-engineering-blueprint@latest status --target . --json
npx create-engineering-blueprint@latest validate --target . --json
```

`validate` returns a non-zero code when the Blueprint manifest/required documents are missing. Manual content modifications are reported but do not automatically fail validation; inspect them during review.

## Documentation language

The CLI wizard, help, errors, generated templates, and the [current quickstart](../QUICKSTART.md) use English by default. Terminal commands are the same across locales; the system does not require an English OS locale or change the application's language. See [Language Policy](LANGUAGE_POLICY.md).

For non-destructive upgrades on all platforms, see [Updating Existing Projects](UPDATING_PROJECTS.md).
