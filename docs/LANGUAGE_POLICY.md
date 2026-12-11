# Documentation Language and Internationalization Policy

## Default language

**English is the primary language of Engineering Blueprint**. User-facing CLI prompts, errors, `--help` output, README files, contributed documentation, framework profiles, and AI agent guidance should use clear, globally understandable English.

The language policy applies to the **toolkit's user interface and author-maintained materials**, not to the products built by users.

## Writing guidelines

- Prefer concise instructions with reproducible commands, concrete expected outcomes and clear warnings.
- Do not embed local drive letters, region-specific dates, informal slang or unexpanded abbreviations in universal examples. Provide Windows-specific syntax only in a clearly marked section.
- Use neutral, inclusive language; avoid claims of certification, security guarantees or passed tests without evidence.
- Use neutral examples such as `my-project`, `my-go-service`, `example.com`, `YOUR_SCOPE`; never include secrets, personal data or fabricated repository ownership.
- Keep Markdown names and CLI options stable unless a versioned migration is necessary.
- Keep technical terms and product names as defined by their upstream projects (e.g. `AGENTS.md`, `README.md`, npm, Flutter, Go).
- For dates, use ISO 8601 (`YYYY-MM-DD`) in data and logs. For quantities and sizes, include units.
- Version examples must match current `package.json` when they describe this release. Examples describing *prior releases* must be explicitly labeled historical.
- State when commands are **not yet available** because publication or permissions are missing.

## Optional translations

Localized documentation can be proposed as separately maintained files in `docs/i18n/<language-tag>/` using BCP 47 identifiers such as `id` or `pt-BR`. English remains authoritative until a full localization strategy (including translation reviews, CLI message catalogs, and drift checks) is implemented.

- A translation must not silently change command semantics or security warnings.
- Do not claim the CLI is fully localized unless every user-facing prompt and error has been checked.
- Keep cross-references to the current English primary guide and mark translation version/last review date.

## Pull-request review

Changes to the CLI user experience should update the English README and relevant checks. Maintainers still review clarity and accuracy manually.
