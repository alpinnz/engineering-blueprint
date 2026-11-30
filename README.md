# Engineering Blueprint v3.4.0

> **Reusable, cross-platform engineering knowledge base and multi-AI initializer** for senior-level software engineering. One package to inject project documentation, framework-specific guidance, and AI coding agent instructions into an existing codebase or a new documentation-only repository.

**Language:** English is the default for the CLI, published guides, examples, and generated engineering templates. See [Language Policy](docs/LANGUAGE_POLICY.md).

**Distribution:** `npm create ...@latest` requires a published npm version. Check the [package page](https://www.npmjs.com/package/create-engineering-blueprint) for current availability; a GitHub source release alone does not guarantee npm publication.

- **Runtime:** Node.js **22+** (Node.js 24 or 26 LTS recommended as of November 2026), no runtime npm dependencies, no Python, no Spec Kit.
- **OS:** Windows, macOS and Linux; no mandatory PowerShell/Bash scripts.
- **Profiles:** 15: React, Next.js, Vue, Angular, SvelteKit, Go, Express, NestJS, Flutter, FastAPI, Django, Laravel, Spring Boot, Rust, Generic.
- **AI adapters:** 12: Codex, Claude Code, Cursor, GitHub Copilot, Gemini CLI, Windsurf, Cline, Roo Code, Continue, Aider, OpenCode, and Generic.
- **Documentation:** 56 common templates + 2 framework guides per profile, plus feature/ADR generators.
- **Safety:** preview-first, no application-code scaffolding, no automatic package installations, never overwrite user-edited documentation.

## 1. Getting started

Once published to npm under the unscoped package name:

```bash
npm create engineering-blueprint@latest
# or
npx create-engineering-blueprint@latest
```

Both commands refer to the npm package **`create-engineering-blueprint`**, following npm initializer conventions. For a scoped name, see [npm publishing](docs/NPM_PUBLISHING.md).

### Before publishing (from this repository)

```bash
npm ci --ignore-scripts
npm run hooks:install
npm run format
npm run precommit
npm run prepublish:check
node bin/create-engineering-blueprint.mjs --help
node bin/create-engineering-blueprint.mjs
```

### English-language wizard: six steps

| Step | Prompt | Suggested default |
|---|---|---|
| 1 | Existing project / new docs repository / update existing Blueprint | Detect project state |
| 2 | Target directory | `.` for existing; `./my-project` for new |
| 3 | Framework profile | Auto-detect; otherwise **Generic** (never silently assume React) |
| 4 | AI tools | Recommended: Codex + Claude + Cursor + Copilot + Gemini |
| 5 | Preset | Standard, Team, Docs Only or Custom |
| 6 | Review and apply | **No** until confirmed (`y`) |

If you already have a React/Go/etc. app, run the wizard **inside the app root**. A new repository created by this tool contains **engineering docs, not a compiled framework app**; create the actual app with the framework's official CLI when needed.

### Non-interactive (same commands on Windows, macOS, Linux)

```bash
# Safe preview: no changes
npx create-engineering-blueprint@latest inject --target . --framework react --tools claude,codex,cursor

# Apply only missing or unchanged managed files
npx create-engineering-blueprint@latest inject --target . --framework react --tools claude,codex,cursor --preset team --apply

# Auto-detect a single framework from application manifests
npx create-engineering-blueprint@latest inject --target ./my-go-service --preset standard --apply

# New DOCS-ONLY repo using a generic profile
npx create-engineering-blueprint@latest inject --target ./my-project --framework generic --create-target --apply

# Using npm create and forwarded args (note the --)
npm create engineering-blueprint@latest -- --target . --framework express --preset standard --apply
```

## 2. Reusable config (new in v3)

Store common settings in an optional JSON file outside or inside any project. See [`examples/blueprint.config.json`](examples/blueprint.config.json):

```json
{
  "framework": "react",
  "tools": ["codex", "claude", "cursor", "copilot", "gemini"],
  "preset": "standard",
  "includeCi": false
}
```

```bash
# Config values are defaults; explicit CLI flags win
npx create-engineering-blueprint@latest inject --config ./blueprint.config.json --target .
npx create-engineering-blueprint@latest inject --config ./blueprint.config.json --target . --framework vue --apply
```

Only `target`, `framework`, `tools`, `preset`, `projectName`, `includeCi`, and `createTarget` are accepted from JSON. **Config cannot contain `apply`, `execute`, arbitrary shell commands or scripts.** Relative target paths are resolved from the terminal's working directory. Config files are **opt-in** (`--config`), never silently loaded.

## 3. Engineering presets and artifacts

All presets install the same full engineering documentation. The optional extras differ:

| Preset | Full docs | Evidence audit | Docs-presence CI |
|---|:---:|:---:|:---:|
| `docs` | Yes | No | No |
| `standard` | Yes | Yes | No |
| `team` | Yes | Yes | Yes |
| Wizard `custom` | Yes | Optional | Optional |

**Core knowledge base:**

- **Product:** overview, PRD, domain model, roadmap, glossary.
- **Architecture:** C4-style system/container diagrams, architecture, non-functional requirements, dependency boundaries, integration map, ADR history.
- **Engineering:** coding standards, quality gates, testing strategy, security, threat model, impact assessment, development workflow, AI handoff, context retention, tuning evidence, definition of done.
- **Contracts:** API contract, OpenAPI starter, database and optional event schemas.
- **Operations:** deployment, observability, runbook, incident response, release checklist, backup/restore.
- **Feature work:** own plain Markdown `spec.md` → `plan.md` → `tasks.md` (not Spec Kit).
- **Framework:** `FRAMEWORK_GUIDE.md` and `TUNING_LOOP.md` selected by the profile.

Files contain **DRAFT/TODO placeholders**; generator output is not evidence that any business architecture, security guarantee, or quality target is true. Engineers and coding agents must verify source/tests and replace assumptions with reviewed facts.

## 4. CLI reference

| Command | Purpose | Writes by default? |
|---|---|:---:|
| `(no args)` / `init` | Interactive setup wizard | Only after confirmation |
| `profiles [--json]` | List 15 framework profiles | No |
| `tools [--json]` | List 12 AI coding adapters | No |
| `inject` | Preview/apply initial Blueprint injection | Only with `--apply` |
| `update` | Preview/check/apply template updates for previously injected projects | Only with `--apply` |
| `sync` | Backward-compatible update/injection command | Only with `--apply` |
| `status --target . [--json]` | Report clean / edited / missing managed docs | No |
| `validate --target . [--json]` | Fail if required docs or managed outputs are missing | No |
| `audit --target . [--write]` | Build a source-linked evidence inventory; never overwrite an existing report | Only with `--write` |
| `tune --target . --focus quality` | Plan and display relevant available checks | No |
| `tune ... --execute --record` | Run declared existing project commands, record actual results | Yes; explicit execution |
| `new-feature --name product-import [--apply]` | Create feature spec/plan/tasks | Only with `--apply` |
| `new-adr --title "Use outbox" [--apply]` | Create numbered architecture decision record | Only with `--apply` |
| `doctor [--json]` | Inspect CLI runtime, profiles and AI adapters | No |

Example maintenance loop:

```bash
npx create-engineering-blueprint@latest status --target .
npx create-engineering-blueprint@latest validate --target .
npx create-engineering-blueprint@latest audit --target . --write
npx create-engineering-blueprint@latest new-feature --target . --name product-import --apply
npx create-engineering-blueprint@latest tune --target . --focus quality
# Review the actual project scripts and trust the repository before opting into execution:
npx create-engineering-blueprint@latest tune --target . --focus quality --execute --record
```

**Tuning is NOT an autonomous refactor.** The CLI records known checks, distinguishes `PASS`, `FAIL`, `SKIPPED`, `NOT RUN`, and does not modify application source. The engineer/AI agent implements changes based on the feature plan and reviews the results.

The audit report links each detected framework observation to its manifest or directory source. A present dependency or file is evidence of declaration or presence only; it does not prove runtime use or implementation quality. A missing signal means the configured root-level checks did not find it, not that the capability is absent.

## 5. Framework detection and monorepos

Detection reads known local manifests, including `package.json`, `go.mod`, `pubspec.yaml`, Python dependencies, `composer.json`, `Cargo.toml` and Maven/Gradle files. It does **not** inspect entire source trees or install packages. Framework detection can be uncertain or ambiguous. Pass `--framework` explicitly when necessary; `generic` works for any unsupported language/stack.

**Recommended for monorepos:** inject separately in each application/package root so React and Go services get different instructions. Keep cross-application architecture in a shared infrastructure repository or a single root doc referenced by subprojects. **Do not** force one framework profile into a polyglot root.

## 6. One source of truth across AI coding agents

- `AGENTS.md` is the primary versioned policy with requirements, architectural guardrails, security rules and completion reporting.
- Native adapters such as `CLAUDE.md`, `.cursor/rules/*.mdc`, `.github/copilot-instructions.md`, and `GEMINI.md` are short pointers to the canonical docs.
- Use `--tools portable` for only `AGENTS.md`, `--tools all` for all adapters, or `--tools claude,codex,cursor` for a subset.
- Switching agents does **not** transfer private chat histories or internal memories. Preserve verified context via Git, ADRs, feature docs, test evidence and `AI_HANDOFF_TEMPLATE.md`.
- Some AI tools need explicit file references or manual onboarding; see [Multi-Agent Compatibility](docs/MULTI_AGENT_COMPATIBILITY.md).

## 7. Safety and versioning

1. Preview creates **nothing**. `--apply` is explicit; the wizard defaults to **No**.
2. The injector only creates missing files or updates files whose bytes match the last saved hash in `.engineering/blueprint-manifest.json`.
3. Manually edited / pre-existing files are **PROTECTED**. Source code is never overwritten or scaffolded.
4. Unsafe relative paths, symlink output destinations and invalid manifests are rejected.
5. Disabling an AI adapter does **not** delete files it previously generated.
6. Existing v1.x/2.x/3.x manifests remain readable by the **Node.js CLI**. The legacy Python generator is retired and is not included in the repository or npm package.
7. `status` and `validate` are read-only. `audit --write` preserves an existing manually annotated report.
8. External project scripts run only with explicit `tune --execute`; never run it on an untrusted repo.

> This is a safe-by-default local toolkit, **not** a security sandbox. Do not run untrusted CLI packages, configs, application check scripts, or repository content under privileged accounts. Inspect any package prior to publication/use.

## 8. Testing and automated npm publication

Engineering Blueprint is prepared for **`alpinnz/engineering-blueprint`** and the npm package **`create-engineering-blueprint`**. The repository's GitHub Actions **Repository Secret** `NPM_TOKEN` is the default authentication source. No deployment environment or `NPM_PUBLISH_METHOD` variable is required for the default release path.

```bash
npm ci --ignore-scripts
npm run precommit
npm run prepublish:check
npm run release:check -- --tag v3.4.0 --repo alpinnz/engineering-blueprint
npm pack --dry-run --json
```

The cross-platform test workflow covers **Ubuntu, Windows and macOS** with supported Node 22/24/26 versions, but each platform needs its own successful GitHub Actions run before claiming it passed. The Python legacy workflow is separate and manual.

The release workflow `.github/workflows/publish.yml` starts **only when an annotated `vX.Y.Z` tag is pushed**. It validates repository identity, tag, default-branch ancestry and package version, then runs the full pre-publish checks, packs a single checksum-verified npm tarball, and publishes it with `NODE_AUTH_TOKEN: ${{ secrets.NPM_TOKEN }}` in the publish step only. The pre-publish check confirms the version is not already listed in npm. This source archive **does not publish to npm automatically**; only a configured repository with a valid secret can perform the remote publish.

```bash
# After merging source and CI config into the default branch:
git push origin main
git tag -a v3.4.0 -m "Release v3.4.0"
git push origin v3.4.0
```

**Exact GitHub configuration:** [Actions secrets](https://github.com/alpinnz/engineering-blueprint/settings/secrets/actions), [New repository secret](https://github.com/alpinnz/engineering-blueprint/settings/secrets/actions/new). Store the **npm granular publishing token** under the case-sensitive name `NPM_TOKEN`, not its actual value in the repository.

**Important:** npm is targeting **January 2027** for removing direct publishing via granular bypass-2FA tokens. The recommended permanent alternative is **Trusted Publishing OIDC**; to opt in, configure the npm Trusted Publisher for GitHub repo `alpinnz/engineering-blueprint`, workflow `publish.yml` **without an environment**, then set GitHub Actions variable `NPM_PUBLISH_METHOD=oidc`. For current token mode, leave that variable absent or set it to `token`.

See [GitHub Actions setup](docs/GITHUB_ACTIONS_SETUP.md), [Publishing Guide](docs/NPM_PUBLISHING.md), [Release Automation](docs/RELEASE_AUTOMATION.md), [Release Requirements](docs/RELEASE_REQUIREMENTS.md), [Release Checklist](docs/RELEASE_CHECKLIST.md), and [Security Policy](SECURITY.md).

## Update a previously injected project (Node.js only)

Run the **latest published generator**, not the version previously used to inject the project:

```bash
# Run from the target project directory (any OS)
npx create-engineering-blueprint@latest update --target .
npx create-engineering-blueprint@latest update --target . --check
npx create-engineering-blueprint@latest update --target . --apply
```

The first command is a read-only preview. `--check` returns **0** when there are no safe pending changes and the manifest version is current; **1** when an update is available. `--apply` creates missing/new template files and refreshes only files that still match their previously recorded managed hashes. Your code, manually modified documents, and unowned files are not overwritten. To obtain a proposed new version of protected files, add `--save-conflicts` together with `--apply`. Proposals are written beneath `.engineering/updates/<generator-version>/` and must be reviewed and merged manually. Changes to the manifest are not a substitute for code review or a successful test run.

The existing `.engineering/blueprint-manifest.json` is required for `update`. The wizard automatically suggests **Update existing Blueprint** when it finds a managed target. Older `sync` invocations remain supported. See [Updating Projects](docs/UPDATING_PROJECTS.md) for migration, conflict resolution, and CI examples.

The generator itself is **Node.js-only** across Windows/macOS/Linux, even for Go, Flutter, FastAPI and Django projects. Framework-specific quality checks still require the relevant project SDK (e.g. Go, Flutter/Dart, or Python for a Python application).

## 9. Repository layout

```text
engineering-blueprint/
├── package.json                 # npm create-engineering-blueprint (Node 22+)
├── bin/                         # CLI binary
├── src/                         # injector, wizard, reusable config, audit/tuning
├── templates/common/            # 56 shared engineering doc templates
├── profiles/                    # 15 framework profiles
├── adapters/                    # 12 AI agent adapters
├── examples/                    # ADR/features/config/docs CI
├── scripts/                     # Release checks, hook installer + repository configurator
├── package-lock.json             # Locked metadata for npm ci
├── test/                        # Node test suite + installed tarball smoke
├── docs/                        # publishing, updating projects, profiles, cross-OS, multi-agent
├── .github/                     # CODEOWNERS, Cross-OS CI, tagged npm publishing
├── QUICKSTART.md
├── CHANGELOG.md
└── README.md
```

Documentation: [Quickstart (English)](QUICKSTART.md) · [Updating Projects](docs/UPDATING_PROJECTS.md) · [npm Release](docs/NPM_PUBLISHING.md) · [Cross-platform](docs/CROSS_PLATFORM.md) · [Multi-AI agents](docs/MULTI_AGENT_COMPATIBILITY.md) · [Framework authoring](docs/PROFILE_AUTHORING.md) · [Language policy](docs/LANGUAGE_POLICY.md) · [Contributing](CONTRIBUTING.md) · [Changelog](CHANGELOG.md).

MIT license for the toolkit and template materials. The generator does not relicense any application code in the target repository.
