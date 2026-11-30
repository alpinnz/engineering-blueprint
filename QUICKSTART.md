# Engineering Blueprint — Quickstart Guide (v3.4.0)

**Language: English (international default).** This guide covers installation, the interactive wizard, existing projects, new documentation repositories, framework profiles, AI coding agents, safe updates, and npm publishing. The CLI, generated documentation, and built-in guidance use English by default.

> **Publication status:** The downloadable source and npm archive are local release artifacts. They have **not been published to the public npm registry**. The `npm create` and `npx` examples below become available **only after the owner publishes the package** under the corresponding npm name.

## Contents

1. [Requirements](#1-requirements)
2. [Try the CLI before npm publication](#2-try-the-cli-before-npm-publication)
3. [Install after publication](#3-install-after-publication)
4. [Interactive six-step setup](#4-interactive-six-step-setup)
5. [Framework and AI tool selection](#5-framework-and-ai-tool-selection)
6. [Engineering presets](#6-engineering-presets)
7. [Non-interactive examples](#7-non-interactive-examples)
8. [Generated project layout](#8-generated-project-layout)
9. [Repeatable configuration](#9-repeatable-configuration)
10. [Senior engineering workflow](#10-senior-engineering-workflow)
11. [Safe synchronization and validation](#11-safe-synchronization-and-validation)
12. [Monorepos and multiple frameworks](#12-monorepos-and-multiple-frameworks)
13. [Cross-platform notes](#13-cross-platform-notes)
14. [Troubleshooting](#14-troubleshooting)
15. [Release and publishing](#15-release-and-publishing)

## 1. Requirements

- **Node.js 22+**; use an actively supported LTS line (Node.js 24 or 26 LTS as of November 2026).
- **npm** for `npm create`, `npx`, and working with a published package.
- A readable project directory. Only an explicit apply operation can create or update generated files.
- No Python, Docker, Bash, PowerShell scripts, Spec Kit, or third-party runtime dependencies are required to run the generator.

You need a framework's SDK, package manager, and application dependencies **only if you plan to run that application's build, tests, or tuning checks**.

```sh
node --version
npm --version
```

## 2. Try the CLI before npm publication

Extract the repository ZIP, open a terminal at its root, and run:

```sh
node bin/create-engineering-blueprint.mjs --help
node bin/create-engineering-blueprint.mjs doctor
node bin/create-engineering-blueprint.mjs profiles
node bin/create-engineering-blueprint.mjs tools
node bin/create-engineering-blueprint.mjs
```

The final command starts the interactive wizard when the terminal supports interaction. Commands and relative paths work on Windows, macOS, and Linux. If you are in another project directory, supply an absolute path to `bin/create-engineering-blueprint.mjs` and pass `--target .`.

To validate the repository's own source:

```sh
npm run verify
npm run precommit
```

`npm run verify` checks formatting, syntax, tests, the offline tarball smoke test, and package contents. Run `npm run hooks:install` once per clone to enable the same pre-commit checks automatically. Neither command publishes to npm.

## 3. Install after publication

**Interactive initializer:**

```sh
npm create engineering-blueprint@latest
```

**Equivalent npx invocation:**

```sh
npx create-engineering-blueprint@latest
```

These map to the npm package `create-engineering-blueprint`. For a name owned by your npm organization, use the appropriate scoped initializer instead:

```sh
npm create @YOUR_SCOPE/engineering-blueprint@latest
npx @YOUR_SCOPE/create-engineering-blueprint@latest
```

An unscoped name must be available or owned by the publisher. Do not assume the package exists based on these examples alone. See [npm Publishing](docs/NPM_PUBLISHING.md).

## 4. Interactive six-step setup

The wizard is **English-first**. Press **Enter** for the suggested default, type an option number, or type its identifier. The final confirmation defaults to **No**.

| Step | Selection | Suggested default | Reason |
|---|---|---|---|
| 1 | Inject existing / create docs repository / update Blueprint | Derived from directory state | Avoid modifying the wrong repository |
| 2 | Target directory | Current directory for existing apps | Keep commands simple |
| 3 | Framework | Auto-detected if unambiguous; otherwise Generic | Apply stack-specific guidance only where appropriate |
| 4 | Coding AI tools | Recommended: Codex, Claude, Cursor, Copilot, Gemini | Maximize interoperability |
| 5 | Engineering preset | Standard | Full docs plus baseline evidence audit |
| 6 | Review and apply | No | Preview before writes |

**Example interaction (illustrative):**

```text
Engineering Blueprint — Interactive Setup
All presets include the complete engineering documentation baseline. No Spec Kit required.

[1/6] What would you like to do?
  1. Inject into an existing project
  2. Create a new engineering docs repository
  3. Synchronize an existing Blueprint
Select [1]: 1

[2/6] Project directory [.]: .
[3/6] Which framework does this project use?  ...
[4/6] AI coding tools?                       ...
[5/6] Engineering preset?                   ...
[6/6] Review & Apply
Apply these changes after reviewing the preview? [y/N]: n
Preview complete. No files were changed.
```

A **new docs repository** does not scaffold a React, Go, Flutter, or other framework application. Use the official framework CLI separately for the actual app.

## 5. Framework and AI tool selection

### Framework profiles (15)

| Frontend / mobile | Backend / services | General |
|---|---|---|
| `react`, `nextjs`, `vue`, `angular`, `sveltekit`, `flutter` | `go`, `express`, `nestjs`, `fastapi`, `django`, `laravel`, `springboot`, `rust` | `generic` |

Profiles provide `FRAMEWORK_GUIDE.md`, `TUNING_LOOP.md`, manifest detection logic, and check suggestions. The generator does **not** install or upgrade the framework.

### AI coding adapters (12)

`codex`, `claude`, `cursor`, `copilot`, `gemini`, `windsurf`, `cline`, `roo`, `continue`, `aider`, `opencode`, `generic`.

| Selection | Use case |
|---|---|
| `recommended` in the wizard | Most common Codex + Claude + Cursor + Copilot + Gemini workflow |
| `all` | Generate every supported adapter |
| `portable` | Generate only canonical `AGENTS.md` instructions |
| `claude,codex,cursor` | Generate specific adapters only |

The canonical project engineering policy is `AGENTS.md`; tool-native files reference it rather than maintaining contradictory copies. **Private AI conversations and memory are not shared between providers.** Preserve durable context through versioned docs, ADRs, feature specs, check logs, and handoff notes.

## 6. Engineering presets

Each preset generates the **same complete baseline** of approximately 56 common engineering templates. Presets do not reduce architecture, security, testing, requirements, or operation documentation.

| Preset | Engineering documents | Baseline audit | Docs-presence CI |
|---|---|---|---|
| `docs` | Full set | No | No |
| `standard` | Full set | Yes, if absent | No |
| `team` | Full set | Yes, if absent | Yes |
| Custom (wizard only) | Full set | Optional | Optional |

Documents are scaffolds containing instructions and placeholders—not assertions that the project meets architecture, compliance, or performance requirements.

## 7. Non-interactive examples

These examples use `npx` **after publication**. For an unpublished local release, replace `npx create-engineering-blueprint@latest` with `node /absolute/path/to/engineering-blueprint/bin/create-engineering-blueprint.mjs`.

```sh
# Preview an existing React project (read-only)
npx create-engineering-blueprint@latest inject --target . --framework react --tools claude,codex,cursor --preset standard

# Apply the same configuration
npx create-engineering-blueprint@latest inject --target . --framework react --tools claude,codex,cursor --preset standard --apply

# Existing Go service: detect framework from go.mod
npx create-engineering-blueprint@latest inject --target ./my-go-service --preset team --apply

# Existing Flutter app
npx create-engineering-blueprint@latest inject --target ./mobile-app --framework flutter --apply

# New docs-only project with an unsupported stack
npx create-engineering-blueprint@latest inject --target ./new-project --framework generic --create-target --apply

# Using npm create (the double-dash forwards CLI options)
npm create engineering-blueprint@latest -- --target . --framework express --preset team --apply
```

The tool performs **no application-source scaffolding or refactoring**. Its purpose is documented context, contracts, guardrails, and reproducible engineering guidance.

## 8. Generated project layout

```text
my-project/
├── AGENTS.md                           # Canonical engineering and AI policy
├── CLAUDE.md                           # Optional Claude adapter
├── GEMINI.md                           # Optional Gemini adapter
├── .cursor/rules/                      # Optional Cursor adapter
├── .github/copilot-instructions.md     # Optional Copilot adapter
├── .engineering/
│   ├── blueprint-manifest.json          # Managed file hashes and settings
│   └── reports/PROJECT_AUDIT.md        # Optional baseline evidence report
└── docs/
    ├── README.md
    ├── product/                         # Vision, PRD, glossary, domain model, roadmap
    ├── architecture/                    # C4 views, ADRs, boundaries, NFRs, integrations
    ├── contracts/                       # OpenAPI, database and event contracts
    ├── engineering/                     # Coding, security, tests, quality gates, AI handoff
    ├── operations/                      # Deployment, monitoring, incidents, backup/recovery
    ├── framework/                       # Selected framework guide and tuning loop
    └── features/                        # Per-feature spec.md, plan.md, tasks.md
```

### Architecture guidance

For a new project, begin with `AGENTS.md`, `docs/product/PRD.md`, `docs/architecture/ARCHITECTURE.md`, `docs/engineering/CODING_STANDARDS.md`, and `docs/engineering/TESTING_STRATEGY.md`. Do not ask an AI agent to treat placeholder architecture decisions as verified facts. Confirm boundaries with the existing codebase, product needs, and available test evidence.

## 9. Repeatable configuration

Reuse settings across repositories with `--config`; the file is never loaded implicitly.

```json
{
  "framework": "react",
  "tools": ["codex", "claude", "cursor", "copilot", "gemini"],
  "preset": "standard",
  "includeCi": false
}
```

```sh
npx create-engineering-blueprint@latest inject --config ./blueprint.config.json --target ../my-frontend
npx create-engineering-blueprint@latest inject --config ./blueprint.config.json --target ../my-frontend --apply
```

Command-line flags override config fields. Config cannot enable `apply`, execute arbitrary commands, or bypass explicit confirmation. Review files before use, especially in shared or untrusted repositories.

## 10. Senior engineering workflow

Use a repeatable, testable loop: **inspect → baseline → specify → plan → implement → validate → review → record → repeat**.

```sh
# Inspect generated documentation state
npx create-engineering-blueprint@latest status --target .
npx create-engineering-blueprint@latest validate --target .

# Create feature work artifacts (plain Markdown, not Spec Kit)
npx create-engineering-blueprint@latest new-feature --target . --name product-import --apply

# Document an architecture decision
npx create-engineering-blueprint@latest new-adr --target . --title "Adopt Transactional Outbox" --apply

# Preview available quality checks
npx create-engineering-blueprint@latest tune --target . --focus quality

# Execute *existing project commands* only after reviewing them
npx create-engineering-blueprint@latest tune --target . --focus quality --execute --record
```

`spec.md` describes requirements, `plan.md` describes implementation strategy, and `tasks.md` breaks the work into verifiable increments. The CLI does **not** implement features or automatically refactor code: your engineer or coding agent does so, using the documents and source as context.

A check is marked **PASS only when executed successfully**. Missing tools and unrun checks cannot be treated as passing tests.

## 11. Safe synchronization and validation

```sh
# Preview an update of managed files
npx create-engineering-blueprint@latest update --target .

# Apply compatible updates without replacing manually edited files
npx create-engineering-blueprint@latest update --target . --apply

# Machine-readable state for CI automation
npx create-engineering-blueprint@latest status --target . --json
npx create-engineering-blueprint@latest validate --target . --json

# Save an evidence audit only if one is not already present
npx create-engineering-blueprint@latest audit --target . --write
```

Safety guarantees are scoped to the injector: no writes without `--apply`, no deletion of source files, and existing or manually edited docs are **protected**. The manifest records hashes of managed files. An unsafe path, symbolic-link destination, or malformed manifest is rejected. Tuning with `--execute` is a separate opt-in capability and runs target project scripts; never use it against untrusted source code.

## 12. Monorepos and multiple frameworks

**Use a separate framework profile for each application/package root.** For example:

```text
workspace/
├── architecture/            # Shared system-level documentation
├── apps/web/                # React => React profile
├── services/api/            # Go => Go profile
└── apps/mobile/             # Flutter => Flutter profile
```

Inject into `apps/web`, `services/api`, and `apps/mobile` independently. Cross-service contracts, network architecture, CI policy, and infrastructure decisions should have one clearly owned source of truth with links from component repositories.

## 13. Cross-platform notes

| Platform | Example terminal | Typical target path |
|---|---|---|
| Windows 10/11 | PowerShell or Command Prompt | `"D:\\Projects\\my-app"` |
| macOS | Terminal | `"$HOME/projects/my-app"` |
| Linux | bash/zsh/fish | `"$HOME/projects/my-app"` |

The generator itself needs Node.js and works through `fs`/`path`/`readline` without requiring shell scripts or a platform-specific native binary. A project may still require its native SDK to run checks. The included CI workflow is configured for Windows, macOS, and Linux; **a configured matrix is not evidence all three OS tests have run**.

## 14. Troubleshooting

| Symptom | Explanation / next step |
|---|---|
| `npm ERR! 404` for the package name | The package might not have been published; verify the name and registry |
| CLI prints help instead of a wizard | It was invoked without an interactive TTY; use `inject --target ...` |
| Framework detection is ambiguous | Use `--framework go`, `--framework react`, etc. explicitly |
| Changes are `PROTECTED` | The target file pre-exists or was manually edited; merge intentionally |
| `validate` exits with code 1 | Read the report for missing docs or managed outputs |
| Quality check is skipped | Framework SDK, dependencies, or configured scripts are missing |
| `npx` attempts network access | Use the local repo CLI or an already installed tarball before public publication |
| Node.js version is too old | Upgrade to a supported LTS version before running the generator |

For full details, see [Cross-Platform](docs/CROSS_PLATFORM.md), [Multi-AI Compatibility](docs/MULTI_AGENT_COMPATIBILITY.md), and [Profile Authoring](docs/PROFILE_AUTHORING.md).

## 15. Release and publishing (GitHub Repository Secret `NPM_TOKEN`)

**Configured release owner:** `alpinnz/engineering-blueprint`. **Expected npm package:** `create-engineering-blueprint` version `3.4.0`. No package was published just by creating this archive.

The default GitHub Actions release flow uses the **repository-level `NPM_TOKEN` secret** already selected in GitHub:

- [Actions secrets](https://github.com/alpinnz/engineering-blueprint/settings/secrets/actions)
- [New repository secret](https://github.com/alpinnz/engineering-blueprint/settings/secrets/actions/new)

Create/confirm the secret with the case-sensitive name **`NPM_TOKEN`**. The secret must hold an **npm granular publishing access token**, not a GitHub token. **No GitHub environment and no `NPM_PUBLISH_METHOD` variable are required** for the default token mode. The workflow verifies source and runs tests before injecting the secret only into the npm publishing step.

Before the release, ensure your npm account can publish the package name, that the token has current direct-publish permissions, and that the version does not already exist. Then run:

```sh
npm ci --ignore-scripts
npm run prepublish:check
npm run release:check -- --tag v3.4.0 --repo alpinnz/engineering-blueprint
npm pack --dry-run --json
```

Merge changes to your GitHub default branch. **Push an annotated tag to publish automatically:**

```sh
git push origin main
git tag -a v3.4.0 -m "Release v3.4.0"
git push origin v3.4.0
```

Only the tag push runs `.github/workflows/publish.yml`; ordinary branch pushes run CI but do not publish. Verify the GitHub run and npm Registry separately:

```sh
npm view create-engineering-blueprint@3.4.0 version
npx create-engineering-blueprint@latest --help
npm create engineering-blueprint@latest
```

**Long-term:** npm currently targets **January 2027** for ending direct granular token publishing. To switch to tokenless Trusted Publishing, configure npm Trusted Publisher for `alpinnz/engineering-blueprint`, workflow filename `publish.yml` (without GitHub Environment), and set GitHub Actions **Variable** `NPM_PUBLISH_METHOD=oidc`. That switches the selected job to OIDC without changing the tagging flow. A stage-only token would require manual 2FA approval instead of automatically publishing.

Full guidance: [GitHub setup](docs/GITHUB_ACTIONS_SETUP.md), [npm publishing](docs/NPM_PUBLISHING.md), [Release Checklist](docs/RELEASE_CHECKLIST.md), and [Security Policy](SECURITY.md).

## Existing project upgrades (Node.js only)

Open the project directory where Blueprint was previously injected. The manifest `.engineering/blueprint-manifest.json` is the update anchor; never delete it to force a new injection.

```bash
npx create-engineering-blueprint@latest update --target .                 # preview
npx create-engineering-blueprint@latest update --target . --check        # CI: 0 current, 1 pending
npx create-engineering-blueprint@latest update --target . --apply        # safe changes only
npx create-engineering-blueprint@latest update --target . --apply --save-conflicts
npx create-engineering-blueprint@latest status --target . --json
```

- `create` means a new document was introduced or a managed file is missing.
- `update` means an unmodified previously managed template has a newer version.
- `same` means generated content is already current.
- `protected` means the file was modified or is not owned by Blueprint; it is never overwritten.
- `--save-conflicts` creates new-template proposals in `.engineering/updates/<version>/`, not automatic merges.

No Python CLI, OS-specific shell script, or Spec Kit is needed. The legacy Python executable has been removed from the generator repository; existing Python-era manifest formats remain compatible. The actual project toolchain (including Python for Django/FastAPI) is separate from the Blueprint CLI.

For a complete migration guide, read [Updating Existing Projects](docs/UPDATING_PROJECTS.md).
