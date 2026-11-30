# Changelog

## 3.4.0 — Node.js-only generator and managed project upgrades

- Removes the legacy Python CLI and Python-only regression workflow from the source distribution; generator runtime is Node.js 22+ across Windows, macOS and Linux. Python remains a project dependency only for Python applications.
- Adds `update` with preview-by-default, `--check` for CI and `--apply` for safe synchronization of previously injected projects. Existing `sync` commands remain compatible.
- Adds optional `--save-conflicts`, preserving customized templates and writing `.engineering/updates/<version>/*.incoming` proposals for review, never overwriting user files.
- Retains historical managed hashes when human edits cause conflicts; improves update status/version visibility and stable date rendering.
- Adds generated `docs/engineering/BLUEPRINT_UPDATES.md`, comprehensive international English update guides, Node-only tests, and upgrade regression coverage.
- Makes audit observations source-linked, reports recognized Docker Compose files, and distinguishes detected JavaScript package-manager signals from defaults or missing evidence.
- Keeps all 15 framework profiles, 12 AI adapters, feature/ADR tooling, GitHub Actions release and repository-secret `NPM_TOKEN` publishing support. No Spec Kit or third-party runtime dependency.

## 3.3.0 — `alpinnz/engineering-blueprint` repository secret publishing

- Configures npm package `create-engineering-blueprint` with real GitHub owner/repo metadata: `alpinnz/engineering-blueprint`, homepage, and issue tracker.
- Makes **GitHub Repository Actions Secret `NPM_TOKEN` the default auth** for tag-triggered npm publication, with no GitHub Environment or repository variable required.
- Preserves npm Trusted Publishing OIDC as explicit `NPM_PUBLISH_METHOD=oidc` opt-in, including necessary GitHub OIDC permissions.
- Maintains strict annotated tag/version checks, default-branch ancestry check, package identity validation, npm CI/test/smoke and SHA256 checksummed tarball published from the same verified artifact.
- Adds repository-specific [GitHub Actions Setup](docs/GITHUB_ACTIONS_SETUP.md), [Security Policy](SECURITY.md), CODEOWNERS, updated publish requirements, workflow guide, release checklist, and troubleshooting.
- Aligns README, English Quickstart, package-lock, automated tests and documentation to version `3.3.0`; no Spec Kit or runtime dependencies are introduced.
- Retains all 55 documentation templates, 15 framework profiles, 12 AI adapters, non-destructive sync, cross-platform Node.js CLI, and older manifest compatibility.
- **Not pushed to GitHub or published to npm** by this archive. The package owner must validate npm namespace ownership, token scope, branch/tag rulesets and successful GitHub Actions release.


## 3.2.0 — GitHub tag-triggered npm publishing (English-first)

- Publishes npm releases when a reviewed, **annotated stable `vMAJOR.MINOR.PATCH` tag** is pushed to GitHub, rather than requiring a manual workflow dispatch.
- Adds two separated release jobs: **Trusted Publishing OIDC by default** and an explicit **GitHub Environment Secret `NPM_TOKEN`** fallback selected through the repository variable `NPM_PUBLISH_METHOD=token`.
- Validates Git tag/version, annotated tag type, default-branch ancestry, actual package/repository identity, and package-lock consistency before attempting publish.
- Adds reproducible `npm ci` via committed lockfile; release job packs once, records SHA256, and publishes the exact verified tarball artifact.
- Adds a preview-first `npm run release:configure` command for real GitHub repository metadata and `npm run release:check` for strict non-network release preflight.
- Updates GitHub Actions to tag-only releases, branch/PR CI across Windows/macOS/Linux, and least-privilege OIDC permissions.
- Expands English release guides with owner prerequisites, npm first-publication, GitHub Environments/Secrets, tag protection, staging-token deprecation, provenance, troubleshooting and checklists.
- Keeps 55 shared documentation templates, 15 framework profiles, 12 AI adapters, and protected injection/sync semantics. No Spec Kit or new runtime dependencies.
- **Not published by this archive.** Owner must verify npm package name and configure their own GitHub/npm identities.


## 3.1.0 — English-first international release

- Makes **English the default language** across interactive wizard prompts, errors, quickstart, release guidance, and published documentation. Existing `ya` / `tidak` answers remain accepted for compatibility, but are no longer displayed in prompts.
- Replaces the old primary `QUICKSTART_ID.md` with a comprehensive English [`QUICKSTART.md`](QUICKSTART.md); retains the same engineering scope, feature specs/plans/tasks, multi-AI adapters, and cross-platform examples.
- Adds a documented [language policy](docs/LANGUAGE_POLICY.md), [contributor guide](CONTRIBUTING.md), and automated English documentation checks.
- Updates README and package metadata to the **3.1.0** release, including tarball packaging of the English quickstart and contributor guide.
- Refreshes Node.js LTS and npm publishing references using official project guidance as of November 2026.
- **No migration needed** for v3.0 injected projects: running `sync --target . --apply` safely updates only unchanged managed documents and preserves manually edited files.
- **Not published by this release.** Owner must verify npm package name and publish explicitly.

## 3.0.0 — Expanded frameworks, reusable configuration, safer audits, project health

- Adds **9 framework profiles** (`vue`, `angular`, `sveltekit`, `nestjs`, `django`, `laravel`, `springboot`, `rust`, `generic`) for **15 total**, including more robust local-manifest detection and generic fallback.
- Adds **10 documentation templates**, retaining all previous engineering context, for **55 common templates**. New areas: glossary, dependency rules, integration map, event contract, quality gates, change impact, AI handoff, incidents, backup/restore, releases.
- Adds `status` and `validate` with read-only JSON output for CI and document drift inspections.
- Adds opt-in `--config` JSON with CLI overrides and safe allowlist; config cannot enable writes or execution.
- `audit --write` now preserves existing reports rather than overwriting human annotations.
- Updates Node engine requirement to **>=22** because Node 20 has passed end of support; CI matrix prepared for Node 22/24/26 on Windows/macOS/Linux.
- npm allowlist now includes the extended docs/changelog; includes offline packed-tarball smoke test.
- Preserves v1/v2 manifest compatibility, default preview, protected user edits, tool adapters, and feature/ADR workflow.
- The package remains **not published** by this generated release; no npm namespace ownership is asserted.


## 2.1.0 — Guided six-step setup and engineering presets

- Introduces a **six-step numbered wizard**: mode (existing/new/sync), target, auto-detected framework, AI agent preset/multi-select, engineering preset, preview/apply.
- **Recommended**, **All**, **Portable**, and **Custom** AI tool selections; default AI set uses Codex, Claude, Cursor, Copilot, and Gemini.
- **Standard**, **Team**, **Docs Only**, and **Custom** engineering presets. Every preset retains the complete engineering documentation library; only optional CI and evidence baseline differ.
- CLI `--preset docs|standard|team` supports automation without interactive questions. Baseline audit is written only if no report already exists.
- Managed-project sync uses stored framework/agent/CI settings without repeat questions. Manual edits, existing source, and unknown files stay protected.
- Added wizard-specific regression tests for defaults, new repositories, AI multi-select, sync, cancellation, invalid input, and CLI preset compatibility.


## 2.0.0 — Node/npm cross-platform distribution

- New **Node.js 20+ dependency-free CLI**, designed for Windows/macOS/Linux via the `create-engineering-blueprint` npm package. Native npm initializer: `npm create engineering-blueprint@latest` (available only after package publication).
- Cross-platform interactive setup wizard with path/framework/agent selection, safe preview, confirmation, and support for empty target directories.
- Feature parity with v1: framework detection, 45 shared templates, six profiles, 12 AI tools, safe manifest syncing, audit, manual/verified tuning loop, feature docs, ADRs, and optional docs CI.
- **Legacy Python v1 manifests can be adopted by Node v2.** The Python source remains as an optional compatibility CLI, not a runtime dependency.
- npm packaging allowlist, tests, cross-platform GitHub Actions matrix, manual trusted-publishing release example, and publishing instructions.
- No Spec Kit, no forced app-scaffold dependencies, no accounts required to generate docs locally.
- Not automatically published: registry package availability and credentials belong to the owner.

## 1.1.0 — Multi-AI coding tools

- Preserves the complete v1.0.0 engineering documentation, framework-specific tuning loops, audit, feature docs, ADRs, CI option and safe non-destructive injector.
- Adds 12 AI tool targets: Codex, Claude Code, Cursor, Copilot, Gemini CLI, Windsurf, Cline, Roo Code, Continue, Aider, OpenCode and generic agents.
- Adds native adapter files for eight coding agents and keeps `AGENTS.md` as canonical engineering policy.
- Adds `blueprint.py tools` and `inject --tools all|portable|claude,codex,...` with persistent selection in the manifest.
- Adds data-driven `adapters/<tool>/tool.json` authoring (no change to injector required for additional tools).
- Adds `docs/engineering/AI_TOOLS.md`, cross-tool context preservation guidance, a handoff prompt, and documentation for adapter authors.
- Maintains dry-run default, respects existing instruction files and user changes, and does not delete deselected adapter files.
- Regression tested with 38 tests, including the original 23 and 15 new multi-agent/safety tests.

## 1.0.0 — Framework-aware engineering baseline

- Introduced the reusable engineering docs injector, six framework profiles, audits, iterative tuning checks, feature specs/plans/tasks, ADRs, and safety-preserving sync.
