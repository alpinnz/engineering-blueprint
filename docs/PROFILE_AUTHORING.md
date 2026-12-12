# Adding a Framework Profile

Framework profiles provide curated guidance that the MCP catalog can compose for a coding agent. Add a profile directory with `profile.json` and `FRAMEWORK_GUIDE.md`; the caller selects it through the MCP request's `framework` field. Unlisted framework names already work through a generic evidence-first fallback, so add a curated profile only when it contributes stable, specific guidance.

## 1. Create a folder

```text
profiles/myframework/
├── profile.json
└── FRAMEWORK_GUIDE.md
```

## 2. Example JSON

```json
{
  "id": "myframework",
  "title": "My Framework",
  "description": "Project type and runtime assumptions."
}
```

## 3. Write meaningful rules

`FRAMEWORK_GUIDE.md` should cover runtime versions, module conventions, test strategy, security risks and common anti-patterns.
Write guidance that helps agents follow the framework's conventions, boundaries, test practices, and security risks. The MCP server only returns the guide content; it does not execute project commands or write application files.

## 4. Verify

Run `npm run typecheck` and inspect the composed bundle. Never use production secrets in profile fixtures.

## Examples of existing profiles

- Frontend: `react`, `nextjs`, `vue`, `angular`, `sveltekit`
- Backend: `go`, `express`, `nestjs`, `fastapi`, `django`, `laravel`, `springboot`, `rust`
- Cross-platform UI: `flutter`
- Other stacks: `generic` (select `framework: "generic"` in the MCP request)

Framework selection may be explicit or inferred by the coding agent from repository manifests and source. For a monorepo, inspect the package being changed and provide its framework context; do not apply one stack profile to unrelated packages.
