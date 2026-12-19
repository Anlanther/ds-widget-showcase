# ADR 0011: Persist Design System Preferences

## Status

Superseded by [ADR 0020](./0020-persist-showcase-state-in-backend.md)

## Date

2026-12-18

## Scope

- `showcase`
- `design-system`

## Context

Showcase lets users switch the token library, toggle light and dark mode, and change component density from the top tab bar.
Without persistence, every reload resets the appearance and can cause a visible flash from the default theme.
The workspace needed a simple browser-local persistence approach that validates stored values and tolerates restricted storage contexts.

## Decision

Persist theme, color scheme, and density preferences in `localStorage` under the `prism-theme`, `prism-color-scheme`, and `prism-density` keys.
Read and validate stored values with `readStoredDesignSystemPreferences()` before bootstrap in `app.config.ts`, then pass them to `provideDesignSystem()`, falling back to `md` density.
Apply runtime changes through `DesignSystemPreferencesService`, which updates `DsDesignSystemService` and writes the corresponding storage key.
Validate values with design system guards such as `isDsThemeId` and accepted scheme and density unions, ignore invalid values, and swallow storage errors.
Components do not call storage helpers directly.
Standalone remote previews do not share host storage preferences and start from their bootstrap defaults.

## Alternatives considered

- **Do not persist preferences** - rejected because reloads would reset user choices and flash the default theme.
- **Persist in cookies** - rejected because preferences are client-only UI state and cookies add request overhead and size limits.
- **Persist on the server per user** - rejected because showcase has no backend user profile and local preferences work for anonymous use.
- **Read storage after bootstrap in a component** - rejected because the initial paint could render the wrong theme or density.
- **Let each component read and write storage** - rejected because it duplicates key handling and validation across components and remotes.

## Consequences

- Preferences survive reloads and apply before first render.
- Storage keys still use the `prism-` prefix from the earlier application branding.
- Invalid or unavailable storage falls back safely to defaults.
- The `DesignSystemPreferencesService` is the single runtime writer, while `DsDesignSystemService` remains the shared runtime state.
- Remote widgets update automatically because they share the design system singleton.

## References

- [top-bar-controls.md](../../apps/showcase/docs/top-bar-controls.md)
- [state-management.md](../../apps/showcase/docs/state-management.md)
- `apps/showcase/src/app/core/state/design-system-preferences.ts`
- `apps/showcase/src/app/core/state/design-system-preferences.service.ts`
- Thread "Add Light Dark Mode Toggle"
