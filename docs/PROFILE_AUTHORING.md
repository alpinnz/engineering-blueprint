# Adding a Framework Profile

Framework profiles provide focused guidance that the toolkit can compose into an existing project. Add a profile directory with `profile.json` and `FRAMEWORK_GUIDE.md`; framework selection is explicit through `--framework`.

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
Write guidance that helps agents follow the framework's conventions, boundaries, test practices, and security risks. The toolkit does not execute profile commands or modify application source.

## 4. Verify

Run `npm run lint` and inspect the composed bundle. Never use production secrets in profile fixtures.

## Examples of existing profiles

- Frontend: `react`, `nextjs`, `vue`, `angular`, `sveltekit`
- Backend: `go`, `express`, `nestjs`, `fastapi`, `django`, `laravel`, `springboot`, `rust`
- Cross-platform UI: `flutter`
- Other stacks: `generic` (use explicit `--framework generic`)

Framework selection is explicit. For a monorepo, choose the project root whose framework guidance should be installed.
