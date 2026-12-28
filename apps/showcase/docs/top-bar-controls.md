# Top Bar Controls

The showcase top `ds-tab-bar` exposes right-aligned utility controls: a release-details help popup, notifications, and a user menu.
The user menu contains a session summary header with the signed-in user's avatar, name, workspace role, and groups as non-interactive chips, followed by the token library selection, the light/dark mode switch item, the component size options, and log out.
For token library configuration and token source files, see [widget-design-tokens.md](./widget-design-tokens.md).

## Release details popup

The `help-circle` icon opens a non-modal anchored `ds-popover` owned by [ShellReleaseDetails](../src/app/shell/components/shell-release-details/shell-release-details.ts).
The popover trigger renders `aria-haspopup="dialog"`, `aria-expanded`, and `aria-controls`, and the popup closes on Escape, outside pointer, or the popover close button while restoring focus to the trigger.
[ReleaseDetailsPanel](../src/app/shell/components/shell-release-details/release-details-panel.ts) projects the body content and describes the app instance currently being served rather than offering an environment selector.
The runtime badge projects into the popover header meta slot and shows the classification resolved from [runtime-config.ts](../src/app/core/config/runtime-config.ts): `Local`, `Deployed - GitHub Pages`, `Deployed - Production`, or `Unknown runtime`, falling back to localhost detection when the release environment is missing.

The Running app section shows the runtime classification, current base URL, version, commit, and either `Served at` for local serving or `Built at`, `Deployed at`, `Deployment tag`, and `Deployed URL` when present for a deployed build.
During local serving, [local-runtime-config.ts](../../../tools/local-dev/local-runtime-config.ts) middleware in [rspack.config.ts](../rspack.config.ts) merges the package version, working-tree git commit, and dev-server start time into `/runtime-config.json` without editing the checked-in file.
[tools/deploy/build-showcase.mjs](../../../tools/deploy/build-showcase.mjs) writes the deployment environment, version, commit, and build timestamp, and [publish-github-pages.mjs](../../../tools/deploy/publish-github-pages.mjs) adds the deployment tag, deployment timestamp, and endpoint to the published Showcase `runtime-config.json` through [showcase-release-metadata.mjs](../../../tools/deploy/environments/showcase-release-metadata.mjs).

The Runtime configuration section shows discovery mode (local manifest or deployed catalogue), source URL, catalogue environment and revision when present, API base URL, and auth mode.
The Loaded widgets section lists the live `WidgetCatalog` entries with type, project, version, release ID, grouping and disabled state, plus catalog load failures, for whichever manifest or deployed catalogue the running app loaded.
Loading and error states are shown inline with a retry action.

For workspace admins, the popup adds an admin actions section and calls `GET /api/admin/oauth/tokens` once.
When the endpoint returns token details, a `Copy OAuth tokens` action copies the JSON token set and shows snackbar feedback; when the endpoint returns `404`, `403` or tokens are otherwise unavailable, the section shows an unavailable message instead of the action.
Non-admin users never see the admin actions section.
The token endpoint contract and behavior are documented in [auth-and-access.md](./auth-and-access.md).

## Compact and mobile behavior

- The shell uses `100dvh` height and applies top and bottom safe-area padding plus inline safe-area insets for notch and home-indicator clearance.
- The tab strip shrinks with `flex: 1 1 auto` and `min-width: 0` so tabs scroll horizontally instead of pushing utility actions off screen.
- `ds-tab-bar` reduces its gap and inline padding below `sm`, while the brand name and lock status label hide below `md` to preserve space for tabs and utility controls.
- Utility buttons use touch-sized hit areas on coarse pointers, and the user menu and release-details `ds-popover` are portaled with viewport-capped width and height so they stay on screen.
- The release-details `ds-popover` keeps its body internally scrollable below the viewport cap.

## User menu

The `user` icon opens a `ds-menu` with a projected `[dsMenuHeader]` region instead of a heading.
The header shows the signed-in user's avatar and name, falling back to `Account`, in one row and the workspace role and session groups as non-interactive `ds-chip` controls in a wrapping row.
The summary is built by `buildSessionSummary()` in [shell-user-menu.ts](../src/app/shell/components/shell-user-menu/shell-user-menu.ts) from `AccessService.role()`, `userRoleLabel()`, and `AuthService.groups()`, with `No workspace role` and `No groups` chips when values are missing.
Chips set `[interactive]="false"` and `[selectable]="false"` so they stay out of menu focus handling, and the avatar wrapper is hidden from assistive technology because the visible name already conveys identity.
The menu is rendered and owned by [ShellUserMenu](../src/app/shell/components/shell-user-menu/shell-user-menu.ts), which builds the item list from `DS_THEMES` and the size options and uses `selectionMode="none"` because it mixes three groups of options plus a destructive action.
The menu triggers `onItemSelect(item)`, which validates typed theme and density ids, shows a check icon on the active token library and density items, applies and persists preferences, and shows snackbar feedback.
Selecting `Log out` calls `AuthService.logout(router.url)` and navigates to the returned authorize route; see [auth-and-access.md](./auth-and-access.md).

## Light and dark mode toggle

The user menu contains a `Dark mode` item with a `moon` icon, a trailing `ds-switch-indicator`, and `checked: isDarkMode()`.
The item renders as a `menuitemcheckbox` with `aria-checked`, and `closeOnSelect: false` keeps the menu open so the switch updates in place.
Selecting it calls `toggleColorScheme()` in [shell-user-menu.ts](../src/app/shell/components/shell-user-menu/shell-user-menu.ts).

### Click flow

1. Selecting the toggle item calls `toggleColorScheme()` through `onItemSelect()` while the menu stays open.
2. `isDarkMode` is a computed signal over `DsDesignSystemService.colorScheme()` that drives the item's `checked` state, and `toggleColorScheme()` selects the opposite `DsColorScheme`.
3. The handler calls `DesignSystemPreferencesService.setColorScheme(nextScheme)`, which updates `DsDesignSystemService` and saves the preferences to the backend.
4. The handler shows a snackbar with `Dark mode enabled` or `Light mode enabled`.

### Service and CSS flow

`DsDesignSystemService.setColorScheme()` in [design-system.service.ts](../../../libs/design-system/ui/src/lib/core/design-system.service.ts) switches the active scheme.

1. It updates `colorSchemeState`, exposed as the read-only `colorScheme` signal.
2. It resolves the active token library with `getDsTheme(theme())` and selects `theme.darkTokens` for dark mode or `theme.tokens` for light mode.
3. It updates the `tokens` signal and re-merges any runtime token overrides created with `setThemeTokens()`.
4. It sets `data-ds-color-scheme` to `light` or `dark` on `document.documentElement`.
5. If a runtime override stylesheet exists, it regenerates the stylesheet with the `:root[data-ds-theme='<id>'][data-ds-color-scheme='<scheme>']` selector so overrides still win over static CSS.

The generated [tokens.css](../../../libs/design-system/tokens/tokens.css) contains static blocks for `[data-ds-color-scheme='light']`, `[data-ds-color-scheme='dark']`, every `[data-ds-theme='<id>']` light palette, and every `[data-ds-theme='<id>'][data-ds-color-scheme='dark']` palette.
Those blocks also set the native CSS `color-scheme` property, so browser-rendered controls and scrollbars follow the selected scheme.
Components consume semantic `--ds-*` custom properties only, so they switch without component-specific dark styles.
Because `DsDesignSystemService` and the design system packages are shared singletons through [tools/module-federation/shared.ts](../../../tools/module-federation/shared.ts), these switches also reach remotely loaded widget components rendered by `RemoteWidget`.
The token document explains how dark palettes are defined and generated: [design-system-tokens.md](../../../libs/design-system/tokens/docs/design-system-tokens.md).

### Persistence and startup

The token library, color scheme, and density persist per user in the local backend under `/api/me/preferences`; [design-system-preferences.ts](../src/app/core/state/design-system-preferences.ts) parses and validates the response.
[app.config.ts](../src/app/app.config.ts) provides the default design system configuration with the default token library, light mode, and `md` density.
[auth.service.ts](../src/app/core/state/auth.service.ts) validates the session before the shell route matches and then calls `DesignSystemPreferencesService.load()`, so saved preferences are applied before the first shell render.
With no saved preferences, the application stays in the default token library, light mode, and `md` density.
Runtime changes go through [design-system-preferences.service.ts](../src/app/core/state/design-system-preferences.service.ts), which updates `DsDesignSystemService` and queues `PUT /api/me/preferences` writes.
When the backend is unavailable, the controls still update in memory and the service exposes the persistence error, but the choices are not restored on reload.

### Interaction with token libraries

`setTheme()` keeps the current color scheme and loads the new token library's light or dark token set, including its color and accent palettes.
`setColorScheme()` keeps the current token library and only swaps the scheme.
Switching a token library clears runtime token and density overrides, while switching color schemes keeps runtime token overrides and merges them over the selected scheme's base tokens.

## Density and component size options

The user menu includes a `Component size` group built from `SHELL_SIZE_MENU_ITEMS` in [shell-user-menu.ts](../src/app/shell/components/shell-user-menu/shell-user-menu.ts).
It reads the active `density()` signal exposed by `DsDesignSystemService`, shows a check icon on the current density item, and exposes these options:

| Menu item | Id  | Base size | Selection snackbar                  |
| --------- | --- | --------- | ----------------------------------- |
| Small     | sm  | 16px      | Component size set to Small (16px)  |
| Normal    | md  | 24px      | Component size set to Normal (24px) |
| Large     | lg  | 32px      | Component size set to Large (32px)  |

`ShellUserMenu` validates `theme:<id>` and `density:<id>` items with typed theme and density guards, and `onItemSelect()` calls `DesignSystemPreferencesService.setDensity(id)` so the change is applied and persisted.
The handler also shows a snackbar with the selected size label and base size.

### Root density application

`DsDesignSystemService.setDensity(density)` in [design-system.service.ts](../../../libs/design-system/ui/src/lib/core/design-system.service.ts) updates the `density` signal and calls `applyRootDensity()`, which sets `data-ds-density` on `document.documentElement`.
The generated [tokens.css](../../../libs/design-system/tokens/tokens.css) contains `:root` `md` defaults plus `[data-ds-density='sm']`, `[data-ds-density='md']`, and `[data-ds-density='lg']` blocks generated from [density.json](../../../libs/design-system/tokens/density.json).
Because the attribute is set on the root element, the density token values cascade to the top tab bar, menus, sidebar, and every widget together, including remotely loaded widgets.
The workbench does not apply `[dsDensity]` to the content area, so there is no separate fixed-density region.

### Density token groups

Each scale in [density.json](../../../libs/design-system/tokens/density.json) defines the same keys:

- `sizeBase` and `controlHeight`
- `controlPaddingX` and `controlPaddingY`
- `fontSizeXs`, `fontSizeSm`, `fontSizeMd`, `fontSizeLg`, `fontSizeXl`, and `fontSize2xl`
- `space1` through `space8`
- `iconSizeXs`, `iconSizeSm`, `iconSizeMd`, `iconSizeLg`, and `iconSizeXl`
- `cardPadding`, `tabBarHeight`, and `accentWidth`

Components consume these values through `--ds-*` custom properties such as `--ds-control-height`, `--ds-space-4`, `--ds-font-size-md`, `--ds-icon-size-md`, `--ds-card-padding`, `--ds-tab-bar-height`, and `--ds-accent-width`, so changing the root density updates all of them together.

### Scoping and overrides

Density can be configured at three levels:

1. Root - set the initial value with `provideDesignSystem({ density: "md" })` or change it at runtime with `DsDesignSystemService.setDensity()`.
2. Subtree - apply `[dsDensity]` from [density.directive.ts](../../../libs/design-system/ui/src/lib/core/density.directive.ts) to a region such as a preview pane; descendants inherit the scale until another override applies.
3. Component - pass `size="sm" | "md" | "lg"` to a component that exposes a `size` input; leaving `size` unset inherits the surrounding density.

The `[dsDensity]` directive only sets `data-ds-density` on its host element, so the matching generated token block applies to the subtree.
Runtime density scale values can be overridden through `provideDesignSystem({ densityScales })` or `DsDesignSystemService.setDensityScale(density, overrides)`.
`setDensityScale()` updates one density scale and rewrites the runtime override stylesheet.
`setTheme()` resets density scales to the selected token library's scales and clears runtime overrides, but keeps the active `sm`/`md`/`lg` density preset.
`setColorScheme()` does not change density.
`reset()` restores the default token library, light color scheme, `md` density, and removes runtime overrides.

## Related code

- [shell.html](../src/app/shell/shell.html) - shell layout, top bar release-details, notification and user-menu components.
- [shell.ts](../src/app/shell/shell.ts) - shell composition and page switching.
- [shell-release-details.ts](../src/app/shell/components/shell-release-details/shell-release-details.ts) and [release-details-panel.ts](../src/app/shell/components/shell-release-details/release-details-panel.ts) - anchored help `ds-popover` trigger, running app details, loaded widget details, admin token copy action, and focus/dismiss handling.
- [release-details.model.ts](../src/app/shell/models/release-details.model.ts) - running app details, runtime classification labels, and loaded widget types.
- [local-runtime-config.ts](../../../tools/local-dev/local-runtime-config.ts) and [showcase-release-metadata.mjs](../../../tools/deploy/environments/showcase-release-metadata.mjs) - local served metadata middleware and published deployment metadata injection.
- [shell-user-menu.ts](../src/app/shell/components/shell-user-menu/shell-user-menu.ts) - user menu component, session summary header, token library and size menu definitions, item builder, typed selection handling, preference actions, logout, and snackbar feedback.
- [access.model.ts](../src/app/core/state/access.model.ts) and [access.service.ts](../src/app/core/state/access.service.ts) - workspace role labels and the `isWorkspaceAdmin` signal.
- [app.config.ts](../src/app/app.config.ts) - initial theme, color scheme, and density configuration.
- [design-system-preferences.ts](../src/app/core/state/design-system-preferences.ts) - validated preference payload parsing.
- [design-system-preferences.service.ts](../src/app/core/state/design-system-preferences.service.ts) - runtime preference updates and backend persistence.
- [design-system.service.ts](../../../libs/design-system/ui/src/lib/core/design-system.service.ts) - color scheme, density, and token state.
- [state-management.md](./state-management.md) - state ownership and preference persistence overview.
- [auth-and-access.md](./auth-and-access.md) - session state and logout behavior.
- [density.directive.ts](../../../libs/design-system/ui/src/lib/core/density.directive.ts) - subtree density scoping.
- [shared.ts](../../../tools/module-federation/shared.ts) - shared singleton runtime config for showcase and widget remotes.
- [tokens.css](../../../libs/design-system/tokens/tokens.css) and [density.json](../../../libs/design-system/tokens/density.json) - generated density and scheme token values.
