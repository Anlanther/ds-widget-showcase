# Design System Tokens

The `@design-system/tokens` package is framework-agnostic and owns the design token contract for every consumer.

The package hosts three named token libraries:

| Token library  | Source                     | Description                                    |
| -------------- | -------------------------- | ---------------------------------------------- |
| `indigo-slate` | `themes/indigo-slate.json` | Default cool indigo palette on slate neutrals. |
| `amber-sand`   | `themes/amber-sand.json`   | Warm amber palette on soft sand neutrals.      |
| `sage-mist`    | `themes/sage-mist.json`    | Calm sage-teal palette on cool mist neutrals.  |

All token libraries share `density.json` so component sizing stays identical across themes.
Each token library can define its own colours, typography, radii, shadows, motion, and z-index values as long as it keeps the same token keys.

## Source and generated files

Token library sources live in `libs/design-system/tokens/themes/*.json` and the shared density scales live in `libs/design-system/tokens/density.json`.
The generator script reads those files and writes two artifacts:

- `libs/design-system/tokens/src/lib/generated/themes.ts` with typed token library definitions and default token objects.
- `libs/design-system/tokens/tokens.css` with static CSS custom properties for `:root`, every `[data-ds-theme='<id>']` selector, and every density selector.

Do not hand-edit the generated files.
After editing a token library or `density.json`, run:

```sh
npx nx run design-system-tokens:generate
```

Verify that generated files are current, for example in CI:

```sh
npx nx run design-system-tokens:check-generated
```

The generator validates that the required theme sections exist, that every token library defines the same keys, that `sm`, `md`, and `lg` density scales define the same keys, and that every colour token is a non-empty string.
It also requires `themes/indigo-slate.json` to exist as the default token library.

## Static CSS and runtime overrides

Baseline CSS is static, so the default token library paints before JavaScript boots and without inline style injection.
The generated CSS includes the default `indigo-slate` theme and the default `md` density tokens at `:root` as a first-paint fallback.
It also emits `[data-ds-theme='indigo-slate']`, `[data-ds-theme='amber-sand']`, and `[data-ds-theme='sage-mist']` blocks for theme switching.
Density blocks are emitted for `[data-ds-density='sm']`, `[data-ds-density='md']`, and `[data-ds-density='lg']`.

Applications include the stylesheet once through their build styles.
Use `libs/design-system/tokens/tokens.css` in this workspace or `@design-system/tokens/tokens.css` when installed from npm.
Applications can switch token libraries either by calling `DsDesignSystemService.setTheme()` or by setting `data-ds-theme` on the document root or any subtree.

Published defaults are deep-frozen so consumers cannot accidentally mutate exported default token objects.
The service only injects an override stylesheet when an application customizes tokens or density scales.
The override stylesheet is removed again when `reset()`, a default `configure()` call, or `setTheme()` runs.

## Token groups

- `colors` - semantic colours such as `primary`, `surface`, `border`, `text`, `success`, `warning`, `danger`, and `info`.
- `typography` - font families, weights, line heights, and letter spacing.
- `radius` - corner radii from `xs` to `full`.
- `shadow` - elevation and focus ring shadows.
- `motion` - durations and easing.
- `zIndex` - stacking order for dropdowns, overlays, modals, and toasts.
- `densityScales` - shared spacing, control sizes, font sizes, icon sizes, card padding, and tab bar height for `sm`, `md`, and `lg`.

CSS variable names are derived from token keys:

- Colours become `--ds-color-*`.
- Typography becomes `--ds-*`, for example `--ds-font-family` and `--ds-font-weight-semibold`.
- Radius becomes `--ds-radius-*`.
- Shadows become `--ds-shadow-*`.
- Motion becomes `--ds-motion-*`.
- Z-index becomes `--ds-z-*`.
- Density scales become `--ds-*`, for example `--ds-size-base`, `--ds-control-height`, `--ds-space-4`, `--ds-font-size-md`, `--ds-icon-size-md`, `--ds-card-padding`, and `--ds-tab-bar-height`.

## Configuring the design system

`provideDesignSystem` accepts a token library id, partial theme token overrides, partial density scale overrides, icons, and an initial density.
Every group can be partially overridden, so changing the design system never requires component edits.

```ts
import { provideDesignSystem } from "@design-system/ui";

export const appConfig: ApplicationConfig = {
    providers: [
        provideDesignSystem({
            theme: "amber-sand",
            density: "md",
            tokens: {
                colors: { primary: "#a16207", primaryHover: "#854d0e" },
                typography: { fontFamily: '"DM Sans", system-ui, sans-serif' },
            },
            densityScales: {
                md: { cardPadding: "20px" },
            },
            icons: {
                brand: { paths: ["M12 3l3 6 6 3-6 3-3 6-3-6-6-3 6-3 3-6Z"] },
            },
        }),
    ],
};
```

The package exports token library helpers:

- `DS_DEFAULT_THEME_ID` is `indigo-slate`.
- `DS_THEMES` is the ordered list of token library definitions with `id`, `label`, `description`, `tokens`, and `densityScales`.
- `DS_THEME_IDS` is the list of valid token library ids.
- `getDsTheme(id)` resolves a token library and falls back to the default for unknown ids.
- `isDsThemeId(value)` narrows a string to `DsThemeId`.
- `DS_DEFAULT_THEME_TOKENS` and `DS_DEFAULT_DENSITY_SCALES` remain available as the default token and density objects.

`DsDesignSystemService` exposes runtime controls for live theming and brand switching:

- `theme`, `tokens`, `densityScales`, `icons`, and `density` read-only signals expose current state.
- `setTheme(themeId)` switches the active token library, sets `data-ds-theme` on the root element, and clears runtime token and density overrides.
- `setThemeTokens(overrides)` updates token values for the active token library and writes the override stylesheet.
- `setDensity(density)` updates the root density (`sm`, `md`, or `lg`).
- `setDensityScale(density, overrides)` edits one density scale and writes the override stylesheet.
- `registerIcons(icons)` adds or replaces icons reactively.
- `getIcon(name)` resolves an icon definition; unknown icons warn once in development and fall back to the configured fallback icon.
- `reset()` restores the default token library and density and removes runtime style overrides.

## Density and component size

Density is the single source of truth for how large every component renders.
The three presets map to the requested base sizes:

| Density | Base size | Control height | Typical use         |
| ------- | --------- | -------------- | ------------------- |
| `sm`    | 16px      | 16px           | Compact layouts     |
| `md`    | 24px      | 24px           | Default layouts     |
| `lg`    | 32px      | 32px           | Comfortable layouts |

Density can be configured at three levels:

1. Top level - `provideDesignSystem({ density: 'md' })` sets the root default.
2. Subtree - apply the `[dsDensity]` directive to scope a density to a region, for example everything below a tab bar.
3. Component - pass `size="sm" | "md" | "lg"` to override the density for an individual component.
   Leaving `size` unset inherits the surrounding density.

Components use density tokens for heights, padding, gaps, font sizes, icon sizes, and card padding, so an entire subtree scales together.
The `[dsDensity]` directive only sets the `data-ds-density` attribute on its host, which lets the matching generated token block apply to the subtree.

## Components and token libraries

Components never reference token values directly, so every component must render correctly with every token library.
Components must use semantic token variables instead of assuming a particular palette, font, radius, or shadow value.
When a shared token is added, add it to every file in `themes/` with the same key so all token libraries stay interchangeable.
When a shared dimension is added, add it to `density.json`.
Verify component changes against all token libraries with `provideDesignSystem({ theme })` or `DsDesignSystemService.setTheme()`.

## Icons

The `@design-system/icons` package owns icon definition types and the built-in registry.
Each icon definition has a `paths` array and optional `viewBox` and `filled` properties.
Icons use the current text colour and inherit sizing from `ds-icon` or density tokens.
Applications can extend or replace the registry through `provideDesignSystem({ icons })` or `DsDesignSystemService.registerIcons()`.
