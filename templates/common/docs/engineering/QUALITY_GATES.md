# Engineering Quality Gates

**Status: DRAFT**. Replace command examples with commands verified in this repository. The CLI never claims tests passed if it did not run them.

## Required checks
| Gate | Command / workflow | Evidence | Required for merge? | Owner |
|---|---|---|---|---|
| Formatting / linting | TODO | TODO | TODO | TODO |
| Type/static checks | TODO | TODO | TODO | TODO |
| Unit tests | TODO | TODO | TODO | TODO |
| Integration / contract tests | TODO | TODO | TODO | TODO |
| Build / compile | TODO | TODO | TODO | TODO |
| Authorization & security review | TODO | TODO | TODO | TODO |
| Change-impact / migration review | TODO | TODO | TODO | TODO |

## State semantics
- **PASS** = check executed successfully with recorded command and environment.
- **FAIL** = check executed and failed; do not merge until resolved or formally accepted.
- **SKIPPED** = command unavailable/not applicable; provide reason and risk.
- **NOT RUN** = check not attempted. Never replace with PASS or assume earlier agents ran it.

## Definition of Done
Use `DEFINITION_OF_DONE.md`, a reviewed acceptance criterion, green required checks and updated relevant documentation. CI, not an agent's prose, is the primary automation evidence.
