# Design System Tokens

The `@design-system/tokens` package is framework-agnostic and owns the design token contract for every consumer.

The package hosts three named token libraries:

| Token library  | Source                     | Description                                    |
| -------------- | -------------------------- | ---------------------------------------------- |
| `indigo-slate` | `themes/indigo-slate.json` | Default cool indigo palette on slate neutrals. |
| `ember-clay`   | `themes/ember-clay.json`   | Rich ember palette on warm clay neutrals.      |
| `teal-pine`    | `themes/teal-pine.json`    | Deep teal palette on cool pine neutrals.       |

All token libraries share `density.json` so component sizing stays identical across themes.
Each token library can define its own colours, accents, typography, radii, shadows, motion, and z-index values as long as it keeps the same token keys.
Every token library also defines a `dark` palette with matching keys for its colour, accent, and shadow tokens under `dark.colors`, `dark.accents`, and `dark.shadow`.

## Source and generated files

Token library sources live in `libs/design-system/tokens/themes/*.json` and the shared density scales live in `libs/design-system/tokens/density.json`.
The generator entry point is `libs/design-system/tokens/scripts/generate.mjs`, with modules under `scripts/lib/`. It reads those files and writes:

- `libs/design-system/tokens/src/lib/generated/themes/index.ts` with the ordered token library definitions, defaults, and `GeneratedDsThemeId`.
- `libs/design-system/tokens/src/lib/generated/themes/density.ts` with the shared density scale tokens.
- `libs/design-system/tokens/src/lib/generated/themes/theme-<id>.ts` with one token library's light and dark token objects.
- `libs/design-system/tokens/tokens.css` with static CSS custom properties for `:root`, every `[data-ds-theme='<id>']` selector, light and dark colour scheme selectors, and every density selector.
- `libs/design-system/tokens/base.css` with `:root` defaults and the `[data-ds-color-scheme]` fallbacks only.
- `libs/design-system/tokens/themes/<id>.css` with the `[data-ds-theme='<id>']` light and dark blocks plus the density blocks for that token library.

Do not hand-edit the generated files.
After editing a token library or `density.json`, run:

```sh
npx nx run design-system-tokens:generate
```

Verify that generated files are current, for example in CI:

```sh
npx nx run design-system-tokens:check-generated
```

Generating also removes stale `generated/themes/theme-<id>.ts` files and stale `themes/<id>.css` files, and `check-generated` fails if any unexpected generated file remains.

The generator validates that the required theme sections exist, that every token library defines the same keys, that every library defines `dark.colors` with the same keys as `theme.colors` plus optional matching `dark` sections, that `sm`, `md`, and `lg` density scales define the same keys, and that every colour token in both schemes is a non-empty string.
It also validates that `accents` keys are safe kebab-case identifiers, that accent values are non-empty color strings, that every token library defines the same accent keys, and that `dark.accents` overrides match the light accent keys.
It also requires `themes/indigo-slate.json` to exist as the default token library.

## Static CSS and runtime overrides

Baseline CSS is static, so the default token library paints before JavaScript boots and without inline style injection.
The generated CSS includes the default `indigo-slate` theme, its accent palette, and the default `md` density tokens at `:root` as a first-paint fallback.
It also emits `[data-ds-theme='indigo-slate']`, `[data-ds-theme='ember-clay']`, and `[data-ds-theme='teal-pine']` blocks for theme switching, plus `[data-ds-theme='<id>'][data-ds-color-scheme='dark']` blocks for dark mode and `[data-ds-color-scheme='light' | 'dark']` fallbacks for the default token library.
Accent custom properties are emitted in every light, dark, and theme block.
Density blocks are emitted for `[data-ds-density='sm']`, `[data-ds-density='md']`, and `[data-ds-density='lg']`.
The colour scheme blocks also set the native CSS `color-scheme` property.

Applications include the stylesheet once through their build styles.
Use `libs/design-system/tokens/tokens.css` in this workspace or `@design-system/tokens/tokens.css` when installed from npm.
`tokens.css` is the aggregate entry point and includes every token library and density block.
Applications that only switch between a subset of token libraries can instead include `base.css` followed by the `themes/<id>.css` files they need:

```ts
styles: [
    "../../libs/design-system/tokens/base.css",
    "../../libs/design-system/tokens/themes/indigo-slate.css",
    "./src/styles.scss",
];
```

Load `base.css` before any `themes/<id>.css` file.
Each `themes/<id>.css` file appends the density blocks, so density order relative to theme blocks is guaranteed within that file.
Applications can switch token libraries by calling `DsDesignSystemService.setTheme()` or by setting `data-ds-theme` on the document root or any subtree, and switch light/dark mode by calling `DsDesignSystemService.setColorScheme()` or by setting `data-ds-color-scheme`.

Published defaults are deep-frozen so consumers cannot accidentally mutate exported default token objects.
The service only injects an override stylesheet when an application customizes tokens or density scales.
The override stylesheet is removed again when `reset()`, a default `configure()` call, or `setTheme()` runs.

## Token groups

- `colors` - semantic colours such as `primary`, `surface`, `border`, `text`, `success`, `warning`, `danger`, and `info`.
- `accents` - open-ended categorical accent palette mapping generic kebab-case palette keys to colour values.
- `typography` - font families, weights, line heights, and letter spacing.
- `radius` - corner radii from `xs` to `full`.
- `shadow` - elevation and focus ring shadows.
- `motion` - durations and easing.
- `zIndex` - stacking order for dropdowns, overlays, modals, and toasts.
- `densityScales` - shared spacing, control sizes, font sizes, icon sizes, card padding, tab bar height, `accentWidth`, `touchTargetMin` (`44px`), and `formFontSizeMin` (`16px`) for `sm`, `md`, and `lg`.

CSS variable names are derived from token keys:

- Colours become `--ds-color-*`.
- Accent palette entries become `--ds-accent-color-<key>`.
- Typography becomes `--ds-*`, for example `--ds-font-family` and `--ds-font-weight-semibold`.
- Radius becomes `--ds-radius-*`.
- Shadows become `--ds-shadow-*`.
- Motion becomes `--ds-motion-*`.
- Z-index becomes `--ds-z-*`.
- Density scales become `--ds-*`, for example `--ds-size-base`, `--ds-control-height`, `--ds-space-4`, `--ds-font-size-md`, `--ds-icon-size-md`, `--ds-card-padding`, `--ds-tab-bar-height`, `--ds-accent-width`, `--ds-touch-target-min`, and `--ds-form-font-size-min`.

## Accent palette

Each bundled token library defines a broad default `accents` palette with 19 keys: `neutral` plus distinct hues such as `red`, `coral`, `orange`, `amber`, `yellow`, `lime`, `green`, `emerald`, `teal`, `cyan`, `sky`, `blue`, `indigo`, `violet`, `purple`, `magenta`, `pink`, and `rose`.
Keys use generic color or palette names so the design system stays product-agnostic; product concepts such as app categories map to palette keys in configuration rather than in tokens.
`dark.accents` overrides the same keys for dark mode, and all bundled token libraries must define matching accent keys.
Components resolve unknown or unsafe accent keys to `neutral`, which also serves as the configured default category accent.

Runtime token overrides can replace existing accent keys or add new keys:

```ts
designSystem.setThemeTokens({
    accents: { brand: "#0f766e", neutral: "#64748b" },
});
```

`accentWidth` in `density.json` generates `--ds-accent-width` with `sm` `2px`, `md` `3px`, and `lg` `4px` values.
Use it for accent lines and similar indicators such as `ds-card` `accentTone`, not for progress or slider tracks.

## Breakpoints

The styles package owns the Sass breakpoint map (`sm` 520px, `md` 720px, `lg` 900px) in `libs/design-system/styles/scss/_breakpoints.scss`.
The tokens package exports `DS_BREAKPOINTS`, `dsBreakpointDownQuery`, and `dsBreakpointUpQuery` from `@design-system/tokens` with the same values so TypeScript component logic uses one breakpoint definition.
`DsMediaQueryService` from `@design-system/ui` caches signal-based `matchMedia` results for responsive component logic.

## Configuring the design system

`provideDesignSystem` accepts a token library id, an initial color scheme, partial theme token overrides, partial density scale overrides, icons, and an initial density.
Every group can be partially overridden, so changing the design system never requires component edits.

```ts
import { provideDesignSystem } from "@design-system/ui";

export const appConfig: ApplicationConfig = {
    providers: [
        provideDesignSystem({
            theme: "ember-clay",
            colorScheme: "dark",
            density: "md",
            tokens: {
                colors: { primary: "#a16207", primaryHover: "#854d0e" },
                accents: { brand: "#0f766e" },
                typography: { fontFamily: '"DM Sans", system-ui, sans-serif' },
            },
            densityScales: {
                md: { cardPadding: "20px", accentWidth: "4px" },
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
- `DS_DEFAULT_THEME_TOKENS`, `DS_DEFAULT_THEME_DARK_TOKENS`, and `DS_DEFAULT_DENSITY_SCALES` remain available as the default token and density objects.
- Each `DS_THEMES` entry exposes both `tokens` for light mode and `darkTokens` for dark mode.

`DsDesignSystemService` exposes runtime controls for live theming and brand switching:

- `theme`, `colorScheme`, `tokens`, `densityScales`, `icons`, and `density` read-only signals expose current state.
- `setTheme(themeId)` switches the active token library while keeping the current color scheme, sets `data-ds-theme` on the root element, and clears runtime token and density overrides.
- `setColorScheme(colorScheme)` switches between `light` and `dark`, sets `data-ds-color-scheme` on the root element, and updates the active token values.
- `setThemeTokens(overrides)` updates token values for the active token library and color scheme, including replacing or adding accent palette keys, and writes the override stylesheet.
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

All three scales share `touchTargetMin` 44px and `formFontSizeMin` 16px.
Components use the coarse-pointer touch target and form text mixins so mobile sizing stays independent of the selected density preset.

Density can be configured at three levels:

1. Top level - `provideDesignSystem({ density: 'md' })` sets the root default.
2. Subtree - apply the `[dsDensity]` directive to scope a density to a region, for example a preview pane.
3. Component - pass `size="sm" | "md" | "lg"` to override the density for an individual component.
   Leaving `size` unset inherits the surrounding density.

Components use density tokens for heights, padding, gaps, font sizes, icon sizes, and card padding, so an entire subtree scales together.
The `[dsDensity]` directive only sets the `data-ds-density` attribute on its host, which lets the matching generated token block apply to the subtree.

## Components and token libraries

Components never reference token values directly, so every component must render correctly with every token library.
Components must use semantic token variables instead of assuming a particular palette, font, radius, or shadow value.
When a shared token is added, add it to every file in `themes/` with the same key so all token libraries stay interchangeable.
When a shared dimension is added, add it to `density.json`.
Verify component changes against all token libraries in both light and dark mode with `provideDesignSystem({ theme, colorScheme })` or the service setters.

## Icons

The `@design-system/icons` package owns icon definition types and the categorized built-in registry.
See [design-system-icons.md](../../icons/docs/design-system-icons.md) for definition shapes, icon categories, built-in icons, rendering through `ds-icon`, and extending or replacing the registry.
