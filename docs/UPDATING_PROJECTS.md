# Updating Projects Previously Injected with Engineering Blueprint

> Applies to `create-engineering-blueprint` v3.4.0 and later. This guide is for **consumers** of the Blueprint npm package, not the process of publishing the generator to npm.

## 1. What changes with an update?

Engineering Blueprint installs documentation and AI coding agent rules into a selected project root. A later version of the generator may introduce new engineering guidance, framework tuning rules, adapter files, or corrections to managed templates.

An update is **not a source-code migration**. It does not modify application code, install dependencies, rewrite configuration, run project scripts, change databases, or deploy an application. It updates only safe, generated documentation files and the project-level Blueprint manifest.

### Requirements

- Node.js **22 or later** and npm; Node.js 24 or 26 LTS recommended.
- Windows, macOS, or Linux. The command and file format are the same on all three.
- A previously injected project that contains `.engineering/blueprint-manifest.json`.
- Access to the latest **published** `create-engineering-blueprint` npm version, or a locally installed release tarball.
- A clean, reviewed Git working tree is recommended before any `--apply` operation.

**You do not need Python for this CLI**, including when injecting Go, Flutter, Express, Django, or FastAPI applications. Building or testing a Django/FastAPI app itself still requires its Python environment, and Go/Flutter apps require their own SDKs.

## 2. Update an existing project

From the **target project's directory**, not the generator source:

```bash
# Inspect the previously installed Blueprint
npx create-engineering-blueprint@latest status --target .

# Preview only: no writes
npx create-engineering-blueprint@latest update --target .

# Optional CI-style check: returns 1 when a safe upgrade or version change is pending
npx create-engineering-blueprint@latest update --target . --check

# Apply safe changes to templates and manifest
npx create-engineering-blueprint@latest update --target . --apply

# Generate new-template proposals for files that must stay protected
npx create-engineering-blueprint@latest update --target . --apply --save-conflicts

# Verify required docs after reviewing changes
npx create-engineering-blueprint@latest validate --target .
```

Equivalent npm initializer form:

```bash
npm create engineering-blueprint@latest -- update --target . --apply
```

**Note:** `@latest` is a remote npm Registry distribution tag, not the latest GitHub commit. These commands require the package to have actually been published. For offline/private testing, execute the binary with `node /absolute/path/to/engineering-blueprint/bin/create-engineering-blueprint.mjs update --target . --apply` or install the supplied `.tgz` locally. See the root [Quickstart](../QUICKSTART.md).

## 3. Update classification and safety

| Label | Meaning | Effect with `--apply` |
|---|---|---|
| `CREATE` | A newly introduced template or absent managed file | Create the new template |
| `UPDATE` | The existing file still matches the previously managed hash, but a newer template exists | Replace it with the new template |
| `SAME` | The file already matches the current rendered template | No change |
| `PROTECTED` | The file has human edits, is unowned, or is a non-regular file | **Never** overwrite it |

Every generated file is evaluated using SHA-256 ownership hashes recorded in `.engineering/blueprint-manifest.json`. The manifest is committed with documentation so future updates can make safe decisions. Existing human-edited managed files retain their **prior hash record** so the CLI can still identify their origin and safely update after human reconciliation.

The update does not automatically remove agent adapters that you deselect. Old adapters remain untouched; review and remove them manually if you no longer need them. Existing framework selection remains unchanged unless you deliberately choose a new repository root; `update` rejects a mismatched framework to avoid corrupting context.

### Protecting project-specific context

**Do not delete the manifest or overwrite a modified `AGENTS.md`** to force an upgrade. It may contain important engineering constraints, architecture decisions, legal or operational requirements, and user modifications not present in a generic template. For a conflict, use the proposal workflow below.

## 4. Inspect and resolve conflicts

When a user modified `AGENTS.md`, or already had a custom `README.md` before the first injection, the generator marks that file `PROTECTED`:

```text
PROTECTED AGENTS.md
UPDATE    docs/framework/TUNING_LOOP.md
CREATE    docs/engineering/BLUEPRINT_UPDATES.md
```

Run:

```bash
npx create-engineering-blueprint@latest update --target . --apply --save-conflicts
```

The CLI leaves `AGENTS.md` unchanged and writes the current proposed template under:

```text
.engineering/
  updates/
    3.4.0/
      AGENTS.md.incoming
      README.md.incoming
```

Compare the `.incoming` file with your project-specific source. Merge applicable guidance into the real document **manually**. A proposal is not automatically active. Existing proposals are never replaced or deleted, even on repeated updates.

Review `status --target . --json` for the manifest version, managed files, pending review list, and safety warnings. Avoid adding `.engineering/updates/` to your Git commit unless your team intentionally wants to review these proposals as artifacts; do not place secrets there.

## 5. Run updates repeatedly

Re-running `update --apply` is safe when the project has not been changed since the previous run. Unmodified managed files become `SAME`; protected documents stay protected. Missing generated documentation is re-created. The date placeholders use the original injection date to prevent a daily re-render from creating meaningless diffs.

If a protected managed file is restored exactly to its prior expected hash, a later `update` can update it automatically. Otherwise, it remains protected for explicit review. After manually merging new content, the resulting file is still protected unless it matches the canonical current template; this is intentional and preserves local ownership.

After updates:

```bash
npx create-engineering-blueprint@latest status --target .
npx create-engineering-blueprint@latest validate --target .
# Run your application's normal checks: npm test, go test, flutter test, etc.
git diff -- .engineering AGENTS.md docs .cursor .github CLAUDE.md GEMINI.md
```

Only commit changes after checking both generated content and project-specific modifications.

## 6. Non-interactive CI checking

For a reproducible CI contract, pin a tested Blueprint version rather than blindly executing `@latest` for unreviewed pull requests. Example (adjust version after release):

```bash
npx --yes create-engineering-blueprint@3.4.0 update --target . --check
```

Exit codes for this command:

- `0`: no safe template changes pending, manifest generator version matches the invoked CLI.
- `1`: new/updated safe templates or generator-version change pending.
- `2`: invalid parameters, missing/corrupt manifest, unsafe path, or another CLI error.

`--check` is read-only and cannot be combined with `--apply`. With `--json`, the CLI produces a machine-readable plan containing `summary`, `previousVersion`, `version`, `conflicts` and `applied` fields. Protected conflicts alone may still require manual attention even when `--check` returns `0`; review `status` warnings and any outstanding proposals.

An example GitHub Actions check is provided in [`examples/blueprint-update-check.yml`](../examples/blueprint-update-check.yml). It is optional and **not** installed into target repositories automatically.

## 7. Migration from earlier versions

- **v3.3/3.2/3.1/3.0:** The Node CLI uses the same manifest format. Run `update --target .` to preview, then `--apply`.
- **v2.x Node generator:** The Node CLI reads the earlier managed hash map and safely adds newly introduced documentation and tool rules.
- **v1.x legacy Python generator:** The Node CLI understands legacy managed manifest structures, so existing targets can be upgraded without running or installing Python. The old `blueprint.py` program has been removed from this repository. No Python-based migration command is required.
- **No `.engineering/blueprint-manifest.json`:** This is not a managed target. Use `inject --target . --framework <framework>` in preview mode first; `update` deliberately refuses to assume ownership.

The `sync` command remains available for scripts written against older releases, but new documentation uses the more explicit `update` command.

## 8. Frameworks, multi-AI, and monorepos

Each target repository/package root uses one selected framework profile. A monorepo with React frontend and Go backend should be injected and updated at separate target directories. The update keeps the saved framework and AI tool choices by default. Adapters for Claude Code, Codex, Cursor, Copilot, Gemini, and other tools continue to reference canonical `AGENTS.md` guidelines and the relevant framework documentation.

Framework-specific tuning checks can be run independently (only with explicit `--execute`):

```bash
npx create-engineering-blueprint@latest tune --target . --focus quality
npx create-engineering-blueprint@latest tune --target . --focus quality --execute --record
```

The CLI does not claim that a project meets its requirements just because documents or agent instructions were generated.

## 9. Publishing the generator vs updating a target

- **Generator maintainers** commit and push an annotated Git tag to `alpinnz/engineering-blueprint`; the repository's GitHub Actions publishing workflow uses the GitHub Repository Secret `NPM_TOKEN` (or OIDC when opted in). See [GitHub setup](GITHUB_ACTIONS_SETUP.md) and [npm publishing](NPM_PUBLISHING.md).
- **Application developers** run `npm create` or `npx` to inject/update their own target projects. They **never need** npm publishing credentials or `NPM_TOKEN` to update a target.

Publishing is not performed by an archive download. An npm package is available via `@latest` only after npm Registry publication succeeds.
