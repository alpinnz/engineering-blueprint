# Flutter Engineering Guide — {{PROJECT_NAME}}

**Framework:** Flutter/Dart. Verify Flutter/Dart versions and deployment targets from `pubspec.yaml` and toolchain.

## Architecture
- Prefer feature-oriented modules where warranted, with clear UI/view-model or controller/repository/data boundaries.
- Do not force Riverpod, Bloc, Provider, Redux, or any state-management package into an existing app; inspect current choice.
- Keep widgets mostly declarative and side effects in appropriately owned lifecycle/controller/application logic.
- Keep domain rules and data access out of oversized build methods; avoid abstractions for trivial widgets.
- Encapsulate platform channels, native permissions and API/storage integrations; document cross-platform differences.

## State and lifecycle
- Model loading, success, empty, error and offline states explicitly.
- Dispose controllers/subscriptions and avoid async updates after object disposal/unmount.
- Guard deep links, session state, navigation and user-controlled routes against unauthorized data display.
- Consider restoration, rotation/resizing, text scaling, accessibility and multiple input modes.

## Security
- Never embed API secrets in the client; secure storage is platform-dependent and not an authorization boundary.
- Minimize permissions, handle sensitive data in logs/crash reports and validate external links.
- Backend must enforce resource-level authorization; validate network/cert policies and privacy requirements.

## Testing
- `flutter test` for unit/widget cases, integration tests for critical journeys and platform interactions.
- Prefer stable finders and semantic assertions; include localization, error and lifecycle states.
- `flutter analyze` and `dart format --output=none --set-exit-if-changed .` in quality gate when available.

## Project verification checklist
- [ ] Inspect Flutter/Dart versions, state-management/router package, supported devices and flavors.
- [ ] Locate DI, repositories, business rules, local cache, authentication and platform-specific code.
- [ ] Verify actual tests, static checks and build targets.
