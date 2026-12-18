# Top Bar Controls

The showcase top `ds-tab-bar` exposes right-aligned utility controls: a token library palette menu, a light/dark mode toggle, help and notification actions, and a component size menu.
This document covers the light/dark toggle and the density menu end to end.
For token library configuration and token source files, see [widget-design-tokens.md](./widget-design-tokens.md).

## Light and dark mode toggle

The toggle is a `ds-icon-button` in [workbench.html](../src/app/features/workbench/workbench.html) placed between the token library palette menu and the help action.
It shows a moon icon in light mode and a sun icon in dark mode.
Its accessible label swaps between `Switch to dark mode` and `Switch to light mode`, so screen reader users hear the next action.

### Click flow

1. Clicking the button calls `toggleColorScheme()` in [workbench.ts](../src/app/features/workbench/workbench.ts).
2. `isDarkMode` is a computed signal over `DsDesignSystemService.colorScheme()`, and `toggleColorScheme()` selects the opposite `DsColorScheme`.
3. The handler calls `DesignSystemPreferencesService.setColorScheme(nextScheme)`, which updates `DsDesignSystemService` and persists the value to `localStorage`.
4. The handler sets the workspace notice to `Dark mode enabled` or `Light mode enabled`.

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

The token library, color scheme, and density are stored in `localStorage` under the `prism-theme`, `prism-color-scheme`, and `prism-density` keys by [design-system-preferences.ts](../src/app/core/state/design-system-preferences.ts).
`readStoredDesignSystemPreferences()` validates each stored value and ignores storage errors in restricted browser contexts.
[app.config.ts](../src/app/app.config.ts) calls `readStoredDesignSystemPreferences()` and passes the stored theme, color scheme, and density to `provideDesignSystem()`, using `md` when no density is stored, so the preferences apply before the first render.
With no stored values, the application starts in the default token library, light mode, and `md` density.
Runtime changes go through [design-system-preferences.service.ts](../src/app/core/state/design-system-preferences.service.ts), which updates `DsDesignSystemService` and writes the matching storage key.
The controls still work in memory when storage is unavailable, but the choices are not restored on reload.

### Interaction with token libraries

`setTheme()` keeps the current color scheme and loads the new token library's light or dark token set.
`setColorScheme()` keeps the current token library and only swaps the scheme.
Switching a token library clears runtime token and density overrides, while switching color schemes keeps runtime token overrides and merges them over the selected scheme's base tokens.

## Density and component size menu

The user icon in the top bar opens a `ds-menu` with the heading `Component size` and single selection enabled.
The menu binds `selectedId` to the `density()` signal exposed by `DsDesignSystemService` and exposes these options:

| Menu item | Id  | Base size | Selection notice                    |
| --------- | --- | --------- | ----------------------------------- |
| Small     | sm  | 16px      | Component size set to Small (16px)  |
| Normal    | md  | 24px      | Component size set to Normal (24px) |
| Large     | lg  | 32px      | Component size set to Large (32px)  |

`selectedIdChange` calls `onDensityChange(id)` and `itemSelect` calls `onSizeSelected(item)` in [workbench.ts](../src/app/features/workbench/workbench.ts).
Both handlers route through the same density validation helper, which calls `DesignSystemPreferencesService.setDensity(id)` so the change is applied and persisted.
The `itemSelect` handler also writes the notice shown in the workspace header.
The menu items themselves are defined in `sizeMenuItems` in [workbench.ts](../src/app/features/workbench/workbench.ts).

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
- `cardPadding` and `tabBarHeight`

Components consume these values through `--ds-*` custom properties such as `--ds-control-height`, `--ds-space-4`, `--ds-font-size-md`, `--ds-icon-size-md`, `--ds-card-padding`, and `--ds-tab-bar-height`, so changing the root density updates all of them together.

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

- [workbench.html](../src/app/features/workbench/workbench.html) - top bar buttons, toggle bindings, and size menu bindings.
- [workbench.ts](../src/app/features/workbench/workbench.ts) - toggle state, density menu handlers, and notices.
- [app.config.ts](../src/app/app.config.ts) - initial theme, color scheme, and density configuration.
- [design-system-preferences.ts](../src/app/core/state/design-system-preferences.ts) - validated `localStorage` read and write helpers for theme, color scheme, and density.
- [design-system-preferences.service.ts](../src/app/core/state/design-system-preferences.service.ts) - runtime preference updates and persistence.
- [design-system.service.ts](../../../libs/design-system/ui/src/lib/core/design-system.service.ts) - color scheme, density, and token state.
- [state-management.md](./state-management.md) - state ownership and preference persistence overview.
- [density.directive.ts](../../../libs/design-system/ui/src/lib/core/density.directive.ts) - subtree density scoping.
- [shared.ts](../../../tools/module-federation/shared.ts) - shared singleton runtime config for showcase and widget remotes.
- [tokens.css](../../../libs/design-system/tokens/tokens.css) and [density.json](../../../libs/design-system/tokens/density.json) - generated density and scheme token values.
