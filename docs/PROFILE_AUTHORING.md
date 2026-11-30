# Adding a Framework Profile

The distribution contains 15 built-in profiles, including `generic`. Any framework can be added without changing the injector, as long as detection is either provided explicitly with `--framework` or implemented in `detectFramework()` (Node CLI).

## 1. Create a folder

```text
profiles/myframework/
├── profile.json
├── FRAMEWORK_GUIDE.md
└── TUNING_LOOP.md
```

## 2. Example JSON

```json
{
  "id": "myframework",
  "title": "My Framework",
  "description": "Project type and runtime assumptions.",
  "checks": [
    {"name": "lint", "argv": ["tool", "lint"], "when_file": "framework.config"},
    {"name": "test", "argv": ["{pm}", "run", "test"], "when_script": "test"}
  ],
  "focus": {
    "architecture": "Inspect actual module dependencies.",
    "quality": "Review contracts and deterministic tests.",
    "security": "Review trust boundaries, auth and secrets.",
    "performance": "Baseline and benchmark one representative journey.",
    "reliability": "Review retries, timeouts and error recovery.",
    "developer-experience": "Improve reproducible local tools."
  }
}
```

Checks use direct argument arrays; **no shell interpolation**. Supported predicates: `when_script`, `when_file`, and `when_directory`; leave omitted for always eligible checks. `{pm}` is replaced with the detected JS package manager (`npm` fallback).

## 3. Write meaningful rules

`FRAMEWORK_GUIDE.md` should cover runtime versions, module conventions, test strategy, security risks and common anti-patterns. `TUNING_LOOP.md` should contain concrete observation/measurement/validation methods; do not promise automatic code changes.

Tokens in Markdown are substituted at injection time: `{{PROJECT_NAME}}`, `{{FRAMEWORK}}`, `{{FRAMEWORK_ID}}`, `{{PACKAGE_MANAGER}}`, `{{DATE}}`. Preserve this exact spelling.

## 4. Add recognition optionally

If the user will pass `--framework myframework`, no detector change is required. For `--framework auto`, add an explicit, high-confidence detector; never guess from the folder name alone. For mixed monorepos, do not auto-select a profile when evidence is ambiguous.

## 5. Test

Run `npm test` and `npm run lint`, then smoke-test preview/apply/reapply to a disposable project directory. Never use production secrets in fixture manifests.

## Examples of existing profiles

- Frontend: `react`, `nextjs`, `vue`, `angular`, `sveltekit`
- Backend: `go`, `express`, `nestjs`, `fastapi`, `django`, `laravel`, `springboot`, `rust`
- Cross-platform UI: `flutter`
- Other stacks: `generic` (use explicit `--framework generic`)

Avoid detection based on untrustworthy folder names. A multi-framework `package.json` may represent a monorepo; select a subproject root or pass `--framework` only when ownership is clear.
