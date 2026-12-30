# Top Bar Controls

The showcase top `ds-tab-bar` exposes right-aligned utility controls: a release-details help popup, the notification center, and a user menu.
The user menu holds a session summary header with the signed-in user's avatar, name, workspace role, and groups as non-interactive chips, followed by the token library selection, the light/dark mode switch, the component size options, and log out.
For token library configuration and token source files, see [widget-design-tokens.md](./widget-design-tokens.md).

## Release details popup

- The `help-circle` icon opens a non-modal anchored `ds-popover` owned by [ShellReleaseDetails](../src/app/shell/components/shell-release-details/shell-release-details.ts).
- The trigger renders `aria-haspopup="dialog"`, `aria-expanded`, and `aria-controls`; the popup closes on Escape, outside pointer, or its close button and restores focus to the trigger.
- [ReleaseDetailsPanel](../src/app/shell/components/shell-release-details/release-details-panel.ts) projects the body content and describes the served app instance instead of offering an environment selector.
- The runtime badge projects into the popover header meta slot with the classification resolved from [release-details.model.ts](../src/app/shell/models/release-details.model.ts): `Local`, `Deployed - GitHub Pages`, `Deployed - Production`, or `Unknown runtime`, falling back to localhost detection when the release environment is missing.
- `Running app` shows the runtime classification, base URL, version, commit, and either `Served at` for local serving or `Built at`, `Deployed at`, `Deployment tag`, and `Deployed URL` when present for a deployed build.
- `Runtime configuration` shows discovery mode (local manifest or deployed catalogue), source URL, catalogue environment and revision when present, API base URL, and auth mode.
- `Loaded widgets` lists the live `WidgetCatalog` entries with type, project, version, release ID, grouping, and disabled state, plus catalog load failures; loading and error states render inline with a retry action.
- Metadata comes from tooling instead of the checked-in `runtime-config.json`: [local-runtime-config.ts](../../../tools/local-dev/local-runtime-config.ts) middleware in [rspack.config.ts](../rspack.config.ts) merges version, git commit, and dev-server start time during local serving, [build-showcase.mjs](../../../tools/deploy/build-showcase.mjs) writes environment, version, commit, and build timestamp, and [publish-github-pages.mjs](../../../tools/deploy/publish-github-pages.mjs) adds deployment tag, timestamp, and endpoint through [showcase-release-metadata.mjs](../../../tools/deploy/environments/showcase-release-metadata.mjs); see [showcase-project.md](./showcase-project.md).
- For workspace admins the popup adds an admin actions section and calls `GET /api/admin/oauth/tokens` once; when token details return, `Copy OAuth tokens` copies the JSON token set and shows snackbar feedback, and when the endpoint returns `404` or `403` or tokens are unavailable, it shows an unavailable message instead.
- Non-admin users never see the admin actions section; the endpoint contract lives in [auth-and-access.md](./auth-and-access.md).

## Compact and mobile behavior

- The shell uses `100dvh` height and applies top and bottom safe-area padding plus inline safe-area insets for notch and home-indicator clearance.
- The tab strip shrinks with `flex: 1 1 auto` and `min-width: 0` so tabs scroll horizontally instead of pushing utility actions off screen.
- `ds-tab-bar` reduces its gap and inline padding below `sm`, while the brand name and lock status label hide below `md`.
- Utility buttons use touch-sized hit areas on coarse pointers, and the user menu and release-details `ds-popover` are portaled with viewport-capped width and height; the popover body stays internally scrollable below the cap.

## User menu

- The `user` icon opens a `ds-menu` with a projected `[dsMenuHeader]` region instead of a heading, rendered and owned by [ShellUserMenu](../src/app/shell/components/shell-user-menu/shell-user-menu.ts) with `selectionMode="none"` because it mixes three option groups with a destructive action.
- The header shows the avatar and user name, falling back to `Account`, in one row, and the workspace role and session groups as non-interactive `ds-chip` controls in a wrapping row.
- `buildSessionSummary()` in [shell-menu-items.ts](../src/app/shell/utils/shell-menu-items.ts) builds the summary from `AccessService.role()`, `userRoleLabel()`, and `AuthService.groups()`, with `No workspace role` and `No groups` chips when values are missing.
- Chips set `[interactive]="false"` and `[selectable]="false"` so they stay out of menu focus handling, and the avatar wrapper is `aria-hidden` because the visible name already conveys identity.
- `onItemSelect(item)` validates typed theme and density ids, shows a check icon on the active token library and density items, applies and persists preferences, and shows snackbar feedback.
- Selecting `Log out` calls `AuthService.logout(router.url)` and navigates to the returned authorize route; see [auth-and-access.md](./auth-and-access.md).

## Light and dark mode toggle

- The menu contains a `Dark mode` item with a `moon` icon, a trailing `ds-switch-indicator`, and `checked: isDarkMode()`.
- It renders as a `menuitemcheckbox` with `aria-checked`, and `closeOnSelect: false` keeps the menu open so the switch updates in place.
- Selecting it calls `toggleColorScheme()` in [shell-user-menu.ts](../src/app/shell/components/shell-user-menu/shell-user-menu.ts).

Click flow:

1. `onItemSelect()` calls `toggleColorScheme()` while the menu stays open.
2. `isDarkMode` is a computed signal over `DsDesignSystemService.colorScheme()` that drives the item's `checked` state, and `toggleColorScheme()` selects the opposite `DsColorScheme` through `DesignSystemPreferencesService.setColorScheme()`, which updates the service and persists to the backend.
3. The handler shows a snackbar with `Dark mode enabled` or `Light mode enabled`.

`DsDesignSystemService.setColorScheme()` in [design-system.service.ts](../../../libs/design-system/ui/src/lib/core/design-system.service.ts) then updates the `colorScheme` signal, resolves the active library with `getDsTheme(theme())` to `theme.darkTokens` or `theme.tokens`, updates `tokens` with any runtime overrides re-merged, sets `data-ds-color-scheme` on `document.documentElement`, and regenerates the runtime override stylesheet with a `:root[data-ds-theme='<id>'][data-ds-color-scheme='<scheme>']` selector so overrides still win over static CSS.
The generated [tokens.css](../../../libs/design-system/tokens/tokens.css) holds the static light, dark, per-theme, and combined theme-dark blocks and sets the native CSS `color-scheme` property, so browser controls and scrollbars follow the scheme; components consume semantic `--ds-*` properties only and switch without component-specific dark styles.
Because `DsDesignSystemService` and the design system packages are shared singletons through [tools/module-federation/shared.ts](../../../tools/module-federation/shared.ts), these switches also reach remotely loaded widgets.
How dark palettes are defined and generated is documented in [design-system-tokens.md](../../../libs/design-system/tokens/docs/design-system-tokens.md).

### Persistence and startup

- The token library, color scheme, and density persist per user in the local backend under `/api/me/preferences`; [design-system-preferences.ts](../src/app/core/state/design-system-preferences.ts) parses and validates the response.
- [app.config.ts](../src/app/app.config.ts) provides the default design system configuration with the default token library, light mode, and `md` density.
- [auth.service.ts](../src/app/core/state/auth.service.ts) validates the session before the shell route matches and then calls `DesignSystemPreferencesService.load()`, so saved preferences apply before the first shell render; with none saved the app stays on the defaults.
- Runtime changes go through [design-system-preferences.service.ts](../src/app/core/state/design-system-preferences.service.ts), which updates `DsDesignSystemService` and queues `PUT /api/me/preferences` writes.
- When the backend is unavailable, the controls still update in memory and the service exposes the persistence error, but choices are not restored on reload.

### Interaction with token libraries

- `setTheme()` keeps the current color scheme, loads the new library's light or dark token set, and clears runtime token and density overrides.
- `setColorScheme()` keeps the current library, swaps only the scheme, and keeps runtime token overrides merged over the selected scheme's base tokens.

## Density and component size options

The `Component size` group is built from `SHELL_SIZE_MENU_ITEMS` in [shell-user-menu.ts](../src/app/shell/components/shell-user-menu/shell-user-menu.ts), reads the active `density()` signal, and shows a check icon on the current item.
`onItemSelect()` calls `DesignSystemPreferencesService.setDensity(id)` so the change is applied and persisted, then shows a snackbar with the selected size label and base size.

| Menu item | Id   | Base size | Selection snackbar                    |
| --------- | ---- | --------- | ------------------------------------- |
| Small     | `sm` | 16px      | `Component size set to Small (16px)`  |
| Normal    | `md` | 24px      | `Component size set to Normal (24px)` |
| Large     | `lg` | 32px      | `Component size set to Large (32px)`  |

### Root density application

`DsDesignSystemService.setDensity()` updates the `density` signal and sets `data-ds-density` on `document.documentElement`.
The generated [tokens.css](../../../libs/design-system/tokens/tokens.css) holds `:root` `md` defaults plus `[data-ds-density='sm']`, `[data-ds-density='md']`, and `[data-ds-density='lg']` blocks generated from [density.json](../../../libs/design-system/tokens/density.json), so density cascades to the top tab bar, menus, sidebar, and every widget together, including remotely loaded ones.
The workbench does not apply `[dsDensity]` to the content area, so there is no separate fixed-density region.
Each scale in [density.json](../../../libs/design-system/tokens/density.json) defines the same keys, covering base and control sizes, padding, font sizes, `space1` through `space8`, icon sizes, `cardPadding`, `tabBarHeight`, `accentWidth`, `touchTargetMin`, and `formFontSizeMin`; components consume them through `--ds-*` properties such as `--ds-control-height`, `--ds-space-4`, `--ds-font-size-md`, `--ds-icon-size-md`, `--ds-card-padding`, `--ds-tab-bar-height`, and `--ds-accent-width`.

### Scoping and overrides

Density applies at the root through `provideDesignSystem({ density })` or `setDensity()`, at a subtree through the `[dsDensity]` directive from [density.directive.ts](../../../libs/design-system/ui/src/lib/core/density.directive.ts), and per component through a `size` input that inherits the surrounding density when unset; see [design-system-tokens.md](../../../libs/design-system/tokens/docs/design-system-tokens.md) for the scoping contract.
Runtime scale values can be overridden through `provideDesignSystem({ densityScales })` or `setDensityScale(density, overrides)`, which updates one scale and rewrites the runtime override stylesheet.
`setTheme()` resets density scales to the selected library's scales and clears runtime overrides but keeps the active `sm`/`md`/`lg` preset, `setColorScheme()` does not change density, and `reset()` restores the default library, light scheme, `md` density, and removes runtime overrides.

## Related code

- [shell.html](../src/app/shell/shell.html) and [shell.ts](../src/app/shell/shell.ts) - shell layout, top bar slots, and page switching.
- [shell-release-details.ts](../src/app/shell/components/shell-release-details/shell-release-details.ts), [release-details-panel.ts](../src/app/shell/components/shell-release-details/release-details-panel.ts), and [release-details.model.ts](../src/app/shell/models/release-details.model.ts) - popover trigger, running app and loaded widget sections, admin token copy, runtime labels, and focus and dismiss handling.
- [local-runtime-config.ts](../../../tools/local-dev/local-runtime-config.ts) and [showcase-release-metadata.mjs](../../../tools/deploy/environments/showcase-release-metadata.mjs) - local served metadata middleware and published deployment metadata injection.
- [shell-user-menu.ts](../src/app/shell/components/shell-user-menu/shell-user-menu.ts) and [shell-menu-items.ts](../src/app/shell/utils/shell-menu-items.ts) - user menu, session summary, menu definitions, typed selection handling, preferences, logout, and snackbar feedback.
- [access.model.ts](../src/app/core/state/access.model.ts) and [access.service.ts](../src/app/core/state/access.service.ts) - workspace role labels and the `isWorkspaceAdmin` signal.
- [app.config.ts](../src/app/app.config.ts), [design-system-preferences.ts](../src/app/core/state/design-system-preferences.ts), and [design-system-preferences.service.ts](../src/app/core/state/design-system-preferences.service.ts) - defaults, validated preference parsing, runtime updates, and backend persistence.
- [design-system.service.ts](../../../libs/design-system/ui/src/lib/core/design-system.service.ts) and [density.directive.ts](../../../libs/design-system/ui/src/lib/core/density.directive.ts) - color scheme, density, and token state, plus subtree density scoping.
- [shared.ts](../../../tools/module-federation/shared.ts), [tokens.css](../../../libs/design-system/tokens/tokens.css), and [density.json](../../../libs/design-system/tokens/density.json) - shared singleton runtime config, and generated token values.
- [state-management.md](./state-management.md) and [auth-and-access.md](./auth-and-access.md) - state ownership and persistence, and session and logout behavior.
