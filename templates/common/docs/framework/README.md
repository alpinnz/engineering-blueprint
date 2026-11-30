# Runtime / Framework Guidance

The injector selects **exactly one framework profile per repository**. This folder contains:

- `FRAMEWORK_GUIDE.md`: framework-specific module boundaries, security and code conventions.
- `TUNING_LOOP.md`: iterative checks, performance/reliability dimensions, and an evidence-based improvement protocol.

They are recommended baselines. Detect actual major versions, module layout, router/state/store/data conventions and scripts before editing existing code.

For polyglot monorepos, inject into separate package/project roots rather than forcing one profile across unrelated frameworks. Never run an injected profile's commands from the wrong working directory.
