# Maintaining Engineering Blueprint in This Project

> Documentation policy; not evidence that the application complies with the baseline.

## Update policy

This project records its Blueprint generator version, selected framework/AI tools, and hashes of managed files in `.engineering/blueprint-manifest.json`. Keep that manifest in version control so subsequent CLI versions can identify safe updates. This is a Node.js CLI and works on Windows, macOS, and Linux. **No Python runtime is required for this generator** (Python application checks are separate).

## Safe upgrade (terminal from project root)

```bash
npx create-engineering-blueprint@latest status --target .
npx create-engineering-blueprint@latest update --target .
npx create-engineering-blueprint@latest update --target . --apply --save-conflicts
npx create-engineering-blueprint@latest validate --target .
```

`update` defaults to preview. It requires the managed manifest and retains the original framework/agent selection. It refreshes only files still matching the previous managed hash. Modified or pre-existing files are marked **PROTECTED** and are not overwritten. Use `--save-conflicts` to write the proposed template versions to `.engineering/updates/<version>/<file>.incoming` for **manual** review and merge. Files previously managed but edited by a person retain their ownership hash for future reconciliation. No application source code, dependencies, or SDKs are installed or rewritten.

## Required review after upgrade

- [ ] Review the CLI output and protected file list.
- [ ] Compare `.incoming` proposals to project-specific policies, ADRs, security rules, and code.
- [ ] Merge only appropriate changes manually; do not drop validated project context.
- [ ] Run relevant repository quality gates and record real results.
- [ ] Commit Blueprint template updates and manifest together after review.

For noninteractive checks, `update --check` returns 1 when a safe upgrade or new generator version is pending, otherwise 0; `validate` checks required document presence and manifest integrity. Neither proves correctness of application behavior.
