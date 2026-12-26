# Styling

This guide explains how styling is shared across the design system, showcase, widget remotes, the widget frame, and widget-kit libraries.
It applies the decisions recorded in [ADR 0002](./adr/0002-design-system-packages-tokens-and-styling.md).
Detailed agent rules live in [styling-instructions.md](../.github/instructions/styling-instructions.md) and [mobile-instructions.md](../.github/instructions/mobile-instructions.md); the helper API lives in [design-system-styles.md](../libs/design-system/styles/docs/design-system-styles.md).

## Styling layers

| Layer                     | Location                                                                           | Owns                                                                                                                                                                      |
| ------------------------- | ---------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Runtime tokens            | `libs/design-system/tokens`                                                        | Semantic `--ds-*` custom properties for themes, accent palettes, color schemes, and density.                                                                              |
| Sass helpers              | `libs/design-system/styles`                                                        | Framework-agnostic mixins, functions, breakpoints, and base reset.                                                                                                        |
| Components and primitives | `libs/design-system/<domain>`, `libs/widget-frame`, and `libs/widget-kit/<domain>` | Shared markup, behavior, accessibility, and compiled component CSS; the design system stays product-agnostic while widget-kit owns domain-aware shared widget components. |
| Local composition         | `apps/showcase`, `apps/widgets`                                                    | Positioning and screen-specific layout only.                                                                                                                              |

Use the first layer that fits: tokens, then components and primitives, then Sass helpers, then a new primitive, then local SCSS.
Runtime theming stays in CSS custom properties; Sass helpers only emit `var(--ds-*)` references.

## Consuming the styles package

Configure `libs/design-system/styles/scss` as a Sass include path in `rspack.config.ts` for apps and widget remotes and in `ng-package.json` for Angular packages.
Load the package with `@use "index" as ds;` and include `@include ds.base-reset;` once in global app and widget stylesheets.
Use `@use` and `@forward` only; do not use `@import` or `@extend`, and do not register `@design-system/styles` in `tools/module-federation/shared.ts` because it has no runtime module.
See [design-system-styles.md](../libs/design-system/styles/docs/design-system-styles.md) for the full mixin catalog and configuration examples.

## Shared primitives

Choose design-system components and primitives before custom markup.
The authoritative primitive catalog lives in [design-system.md](./design-system.md) and the package docs under `libs/design-system/*/docs/`.
Keep local SCSS to layout and composition, and move reusable markup, behavior or compiled CSS to `@design-system/*` through `ds-manager` or to `libs/widget-kit/<domain>` through `widget-kit-manager`.

## Categorical accents

Use the configurable accent palette from `@design-system/tokens` for identity colors such as app category accent lines instead of semantic status tones (`success`, `warning`, `danger`, `info`), which carry status meaning.
Accent keys live in `theme.accents` and `dark.accents`, generate `--ds-accent-color-<key>` custom properties, and can be replaced or extended at runtime through `setThemeTokens({ accents: { ... } })`.
Use `var(--ds-accent-width)` for accent lines and similar indicators instead of per-component widths; do not use it for progress or slider tracks.
`ds-card` exposes `accentTone` for this palette, keeps `undefined` as the no-accent default, and resolves unknown or unsafe keys to neutral; see [design-system-tokens.md](../libs/design-system/tokens/docs/design-system-tokens.md) and [design-system-components.md](../libs/design-system/ui/docs/design-system-components.md).

## Markdown and prose

Markdown and prose styles belong to the renderer that owns them (`wk-markdown` in `libs/widget-kit/chat`).
Use semantic tokens and `@design-system/styles` mixins, do not add global markdown CSS to apps or themes, and scope decorated DOM under a prefixed class when `ViewEncapsulation.None` is required.

## AG Grid and chart theming

Widget grids use AG Grid's Theming API through `dsGridTheme` and `createDsGridTheme()` from `@widget-kit/grid`; see [grid theming](../libs/widget-kit/grid/docs/grid-theming.md).
Widget charts use `WkChart` and `createDsChartTheme()` from `@widget-kit/chart`; see [charts.md](./charts.md) and [chart theming](../libs/widget-kit/chart/docs/charts-theming.md).
Keep widget SCSS to grid and chart host sizing and layout, never add `::ng-deep` or `!important`, and put reusable grid styling in `createPart()` theme parts.

## Mobile and touch styling

Use the design-system shared helpers for touch targets, mobile form text, pointer and hover media, safe areas, breakpoints and `100dvh` fallbacks.
Follow [mobile-instructions.md](../.github/instructions/mobile-instructions.md) for the complete rule set and [design-system-styles.md](../libs/design-system/styles/docs/design-system-styles.md) for mixin names.

## Validation

- `npm run lint:styles` runs stylelint for token-only values, no `@import` or `@extend`, no `!important` or deep selectors, and duplicate declaration checks.
- `npm run test:visual` covers visual and mobile layout, and widget-local suites such as `npx nx run widgets-core-grid:e2e` and `npx nx run widgets-core-chart:e2e` cover grid and chart preview behavior.
- Verify styling changes across token libraries, light and dark schemes, `sm`/`md`/`lg` density, keyboard focus, reduced motion, and coarse-pointer mobile viewports where interactive controls or overlays change.

## Adding a helper or primitive

Add a helper to `@design-system/styles` only when it is reused across components or encodes a design-system rule.
Add shared markup, behavior and compiled CSS as a generic design-system component through `ds-manager`, or as a domain-aware shared widget component through `widget-kit-manager`.
Use the owning skill's placement rules, add stories and package docs, update the relevant `docs/index.md` files, and link new documents from the root docs index.
