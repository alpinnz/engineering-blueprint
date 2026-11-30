# Dependency and Supply-chain Policy

- Prefer standard library and existing maintained packages for simple needs.
- Before adding dependencies, document purpose, alternatives, license, maintenance, upgrade compatibility and attack surface.
- Keep lockfile and manifests in sync; use existing package manager, offline caches only if trusted.
- Review critical vulnerabilities and exploitability; distinguish advisory severity from actual exposure.
- Use supported runtime/framework versions, with planned upgrades rather than opportunistic global changes.
- Any new codegen, plugin or build dependency must be approved and reproducible in CI.

No external spec toolkit is part of this blueprint.
