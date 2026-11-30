# Flutter Framework Tuning Loop

## Focused loop
1. Select one screen/journey; reproduce on named emulator/device, SDK and build mode.
2. Baseline frame times, unnecessary rebuilds, startup, memory or user-visible error rates in Flutter DevTools.
3. Identify widget/state/repository cause; design a small change with lifecycle considerations.
4. Implement and add unit/widget/integration test as appropriate.
5. Run `dart format --output=none --set-exit-if-changed .`, `flutter analyze`, and `flutter test` where a test directory exists.
6. Compare profile-mode frame measurements and app behavior; validate accessibility and offline/lifecycle paths.
7. Record device, version, improvement and next action.

## Framework risks
- Uncontrolled rebuilds, blocking main isolate, image memory pressure, disposed-context issues, navigation/deep link auth, platform permission drift and offline reconciliation.
- Never infer performance from debug-mode FPS alone; compare profile builds on comparable devices.

`npx create-engineering-blueprint@latest tune --target PROJECT --focus performance --execute --record` runs safe verification commands only.
