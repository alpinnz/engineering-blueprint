# Code Ownership and Review Responsibility

GitHub supports `.github/CODEOWNERS` to request code owners' review. The blueprint does **not** inject active ownership rules because it cannot know your team usernames.

## Suggested ownership mapping
- Architecture / major contracts: designated tech lead or architecture group.
- Security-sensitive files: security owner / core platform team.
- Feature modules: accountable product engineering team.
- Infrastructure/deployment: platform / operations team.

See the example in the blueprint repository at `examples/CODEOWNERS.example`. Fill real team identifiers, put it at `.github/CODEOWNERS`, and verify branch protections and review permissions in the hosting platform.

Ownership documents complement but do not replace team approval for migrations, authentication changes, production deployment and destructive operations.
