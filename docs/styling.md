# Styling

This guide covers how styling is shared across the design system, showcase, widget remotes, the widget frame, and widget-kit libraries.
It applies the decisions recorded in [ADR 0002](./adr/0002-design-system-packages-tokens-and-styling.md).
For the helper API, see [design-system-styles.md](../libs/design-system/styles/docs/design-system-styles.md).
For agent-facing rules, see [styling-instructions.md](../.github/instructions/styling-instructions.md) and the `styling-manager`, `ds-manager`, and `widget-kit-manager` skills.

## Styling layers

| Layer                     | Location                                                                           | Owns                                                                                                                                                                      |
| ------------------------- | ---------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Runtime tokens            | `libs/design-system/tokens`                                                        | Semantic `--ds-*` custom properties for themes, color schemes, and density.                                                                                               |
| Sass helpers              | `libs/design-system/styles`                                                        | Framework-agnostic mixins, functions, breakpoints, and base reset.                                                                                                        |
| Components and primitives | `libs/design-system/<domain>`, `libs/widget-frame`, and `libs/widget-kit/<domain>` | Shared markup, behavior, accessibility, and compiled component CSS; the design system stays product-agnostic while widget-kit owns domain-aware shared widget components. |
| Local composition         | `apps/showcase`, `apps/widgets`                                                    | Positioning and screen-specific layout only.                                                                                                                              |

Use the first layer that fits: tokens, then components and primitives, then Sass helpers, then a new primitive, then local SCSS.
Runtime theming stays in CSS custom properties; Sass helpers only emit `var(--ds-*)` references.

## Consuming the styles package

Use the Sass module system:

```scss
@use "index" as ds;

.host-surface {
    @include ds.surface();
    @include ds.transition(border-color, box-shadow, background-color);
}
```

Configure the include path for `libs/design-system/styles/scss`:

- Rspack apps and widget remotes set `stylePreprocessorOptions.includePaths` in `rspack.config.ts`.
- Angular component packages set `lib.styleIncludePaths` in `ng-package.json`.

Global app and widget stylesheets include the shared reset:

```scss
@use "index" as ds;

@include ds.base-reset;
```

Do not use `@import` or `@extend`.
Do not add the styles package to `tools/module-federation/shared.ts` because it has no runtime module.

## Shared primitives

| Need                                      | Primitive                                                                                              |
| ----------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| Vertical or horizontal layout             | `ds-stack`, `ds-inline` from `@design-system/layout`                                                   |
| Responsive card or field grid             | `ds-grid-list`, `ds-grid-tile` with named or numeric gutters                                           |
| Empty, loading, or error state            | `ds-empty-state` from `@design-system/ui`                                                              |
| Warning, danger, info, or success callout | `ds-banner` from `@design-system/ui`                                                                   |
| Tone-colored icon tile                    | `ds-icon-tile` from `@design-system/ui`                                                                |
| Card, dialog, sheet, or widget heading    | `ds-header` with `dsHeaderAction` from `@design-system/ui`                                             |
| Page or section heading group             | `ds-page-header` from `@design-system/ui`                                                              |
| Clickable card with secondary actions     | `ds-card` with `interactive`, `ariaLabel`, `disabled`, `cardClick`, and `headerAction` or footer slots |
| Navigation list, including compact rails  | `ds-nav-list` from `@design-system/navigation`                                                         |

## Markdown and prose

Markdown and prose styles live with the renderer that owns them, currently `wk-markdown` in `libs/widget-kit/chat`.
Use semantic tokens and `@design-system/styles` mixins; do not add global markdown CSS to apps or themes.
`wk-markdown` uses `ViewEncapsulation.None` with `.wk-markdown-host` and `.wk-markdown` prefixed selectors so dynamically decorated code block chrome can inherit tokens.
Code block chrome and copy controls use touch targets and hover gating from the shared helpers.

## AG Grid theming

Widget grids use AG Grid's Theming API through `dsGridTheme` and `createDsGridTheme()` from `@widget-kit/grid`, not legacy CSS themes.
Theme parameters reference semantic `--ds-*` custom properties for colour, typography, spacing, control heights, borders, radii, shadows, and row and header heights, so token library, light and dark scheme, and density changes apply without rebuilding the theme.
When `DsDesignSystemService.density()` changes, call `refreshGridForDensity(api)` for each live grid so AG Grid recalculates row height and virtualisation.

Reusable AG Grid styles belong in the theme object or a `createPart()` theme part in `libs/widget-kit/grid/src/lib/theming/ds-grid-theme.ts`, never in `::ng-deep` or `!important` widget SCSS.
The pagination theme part styles AG Grid's pagination panel to match `ds-paginator` in panel height, spacing, page-size select, numbered page buttons, circular navigation buttons, hover, focus, disabled opacity, and current-page treatment.
`ds-paginator` remains the shared paginator for non-grid content and for server-paged grids that suppress the built-in panel; grids using client-side pagination bind the themed panel with `DS_GRID_PAGINATION_PANELS`, `dsGridLocaleText`, and `LocaleModule`.

Keep widget SCSS to grid host sizing and layout.
The grid host needs a definite height; in an auto-height flex parent use `display: block`, `flex: 1 1 auto`, `align-self: stretch`, `min-width: 0`, and `min-height: 0` instead of `height: 100%`.
Verify grid styling in the browser or with Playwright because AG Grid virtualisation and theme parts require a real layout engine.

## Chart theming

Widget charts use Highcharts through `WkChart` and `createDsChartTheme()` from `@widget-kit/chart`, not widget-level chart colors or SVG overrides.
The shared palette derives series and neutral colors from active semantic tokens, and `WkChart` rebuilds the theme and updates the live chart when tokens, color scheme, density, or density scales change.
Keep widget SCSS to chart host sizing and layout; give chart hosts a definite height and never use `::ng-deep` or `!important` to restyle Highcharts SVG.
Highcharts credits stay enabled by default; change `WK_CHART_LICENSE_ACTIVE` or use `provideWkChartConfig()` only when a license is in place.
See [charts.md](./charts.md) and the `chart-manager` skill for chart theming rules.

## Mobile and touch styling

- Use `--ds-touch-target-min` (`44px`) for coarse-pointer hit areas and apply `ds.touch-target`, `ds.touch-target-square`, or `ds.touch-hit-area` instead of hardcoded sizes.
- Apply `ds.form-text-size` to text-entry controls so inputs and native selects render at least `--ds-form-font-size-min` (`16px`) on coarse pointers and below `sm`, avoiding iOS auto-zoom.
- Use `ds.pointer-coarse` and `ds.hover-capable` instead of raw pointer or hover media queries; keep hover-only styling inside `hover-capable` and keep active states outside it.
- Use the safe-area helpers in `_viewport.scss` and `100dvh` with an `@supports` fallback for screens that need full-height layout or bottom-anchored surfaces.
- Use `DS_BREAKPOINTS`, `dsBreakpointDownQuery`, `dsBreakpointUpQuery`, and `DsMediaQueryService` from `@design-system/ui` when TypeScript needs the same breakpoints as SCSS.
- Below `sm`, `ds-dialog` presents as a bottom sheet with internal scrolling and safe-area footer padding. Showcase uses its compact workbench below `lg` with a drawer sidebar, stacked full-width widgets, a docked widget menu, and move up and down reorder controls.

## Guardrails and validation

- `npm run lint:styles` runs stylelint with rules for token-only values, no `@import` or `@extend`, no `!important` or deep selectors, and no duplicate declarations or selectors.
- `npm run test:visual` runs the root Playwright suite, including the visual baseline for the authorize page, Apps, My Apps, the Interopability workspace, and the Console Lab workspace, plus the specs for core grid state persistence, showcase console notifications, navigation lock, mobile portrait and landscape workflows, and compact workbench layout.
- `npx nx run widgets-core-grid:e2e` covers cell editing, bulk save, failure revert, server paging, sorting, filtering, pagination, and AG Grid diagnostics in the Core Grid standalone preview.
- `npx nx run widgets-core-chart:e2e` covers Highcharts mode rendering, point selection, pie legend state restoration, credits visibility, and Highcharts diagnostics in the Core Chart standalone preview.
- `npx nx run widgets-showcase-console:e2e` covers the Console Lab standalone preview disconnected state.
- `npm run test:visual:update` regenerates visual snapshots after reviewed intentional changes.
- CI runs `npm run lint:styles` alongside Nx lint and builds.
- Verify styling changes across token libraries, light and dark schemes, `sm`/`md`/`lg` density, keyboard focus, reduced motion, and coarse-pointer mobile viewports where interactive controls or overlays change.

## Adding a helper or primitive

Add a helper to `@design-system/styles` only when it is reused across components or encodes a design-system rule.
Add shared markup, behavior, and compiled CSS as a generic design-system component through `ds-manager`, or as a domain-aware shared widget component through `widget-kit-manager`.
Use the owning skill's placement rules, add stories and package docs, update the relevant `docs/index.md` files, and link new documents from the root docs index.
