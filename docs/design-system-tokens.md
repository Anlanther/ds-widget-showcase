# Design System Tokens

The `@design-system/tokens` package is framework-agnostic and owns the design token contract for every consumer.

## Source and generated files

`libs/design-system/tokens/tokens.json` is the source of truth for theme and density values.
The generator script reads that file and writes two artifacts:

- `libs/design-system/tokens/src/lib/generated/defaults.ts` with typed default token objects.
- `libs/design-system/tokens/tokens.css` with static CSS custom properties for `:root` and every density selector.

Do not hand-edit the generated files.
After editing `tokens.json`, run:

```sh
npx nx run design-system-tokens:generate
```

Verify that generated files are current, for example in CI:

```sh
npx nx run design-system-tokens:check-generated
```

The generator validates that the required theme sections exist, that `sm`, `md`, and `lg` density scales define the same keys, and that every colour token is a non-empty string.

## Static CSS and runtime overrides

Baseline CSS is static, so the default theme paints before JavaScript boots and without inline style injection.
The generated CSS includes the default `md` density tokens at `:root` as a first-paint fallback.
It also emits `[data-ds-density='sm']`, `[data-ds-density='md']`, and `[data-ds-density='lg']` blocks.

Applications include the stylesheet once through their build styles.
Use `libs/design-system/tokens/tokens.css` in this workspace or `@design-system/tokens/tokens.css` when installed from npm.

Published defaults are deep-frozen so consumers cannot accidentally mutate exported default token objects.
The service only injects an override stylesheet when an application customizes tokens or density scales.
The override stylesheet is removed again when `reset()` or a default `configure()` call runs.

## Token groups

- `colors` - semantic colours such as `primary`, `surface`, `border`, `text`, `success`, `warning`, `danger`, and `info`.
- `typography` - font families, weights, line heights, and letter spacing.
- `radius` - corner radii from `xs` to `full`.
- `shadow` - elevation and focus ring shadows.
- `motion` - durations and easing.
- `zIndex` - stacking order for dropdowns, overlays, modals, and toasts.
- `densityScales` - spacing, control sizes, font sizes, icon sizes, card padding, and tab bar height for `sm`, `md`, and `lg`.

CSS variable names are derived from token keys:

- Colours become `--ds-color-*`.
- Typography becomes `--ds-*`, for example `--ds-font-family` and `--ds-font-weight-semibold`.
- Radius becomes `--ds-radius-*`.
- Shadows become `--ds-shadow-*`.
- Motion becomes `--ds-motion-*`.
- Z-index becomes `--ds-z-*`.
- Density scales become `--ds-*`, for example `--ds-size-base`, `--ds-control-height`, `--ds-space-4`, `--ds-font-size-md`, `--ds-icon-size-md`, `--ds-card-padding`, and `--ds-tab-bar-height`.

## Configuring the design system

`provideDesignSystem` accepts partial theme tokens, partial density scale overrides, icons, and an initial density.
Every group can be partially overridden, so changing the design system never requires component edits.

```ts
import { provideDesignSystem } from "@design-system/ui";

export const appConfig: ApplicationConfig = {
    providers: [
        provideDesignSystem({
            density: "md",
            tokens: {
                colors: { primary: "#0f766e", primaryHover: "#115e59" },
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

`DsDesignSystemService` exposes runtime controls for live theming and brand switching:

- `tokens`, `densityScales`, `icons`, and `density` read-only signals expose current state.
- `setThemeTokens(overrides)` updates token values and writes the override stylesheet.
- `setDensity(density)` updates the root density (`sm`, `md`, or `lg`).
- `setDensityScale(density, overrides)` edits one density scale and writes the override stylesheet.
- `registerIcons(icons)` adds or replaces icons reactively.
- `getIcon(name)` resolves an icon definition; unknown icons warn once in development and fall back to the configured fallback icon.
- `reset()` restores defaults and removes runtime style overrides.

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

## Icons

The `@design-system/icons` package owns icon definition types and the built-in registry.
Each icon definition has a `paths` array and optional `viewBox` and `filled` properties.
Icons use the current text colour and inherit sizing from `ds-icon` or density tokens.
Applications can extend or replace the registry through `provideDesignSystem({ icons })` or `DsDesignSystemService.registerIcons()`.
