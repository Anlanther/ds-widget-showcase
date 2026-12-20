# Styling

This guide covers how styling is shared across the design system, showcase, widget remotes, the widget frame, and widget-kit libraries.
It applies the decisions recorded in [ADR 0027](./adr/0027-share-styling-through-styles-package-and-primitives.md).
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
| Page or section heading group             | `ds-page-header` from `@design-system/ui`                                                              |
| Clickable card with secondary actions     | `ds-card` with `interactive`, `ariaLabel`, `disabled`, `cardClick`, and `headerAction` or footer slots |
| Navigation list, including compact rails  | `ds-nav-list` from `@design-system/navigation`                                                         |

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

## Guardrails and validation

- `npm run lint:styles` runs stylelint with rules for token-only values, no `@import` or `@extend`, no `!important` or deep selectors, and no duplicate declarations or selectors.
- `npm run test:visual` runs the Playwright visual baseline for the authorize page, Apps, My Apps, and the built-in messaging workspace; `npx nx run widgets-core-grid:e2e` covers grid editing, server paging, and AG Grid diagnostics, while `tests/core-grid.spec.ts` covers the Orders app and persisted grid state in showcase.
- `npm run test:visual:update` regenerates visual snapshots after reviewed intentional changes.
- CI runs `npm run lint:styles` alongside Nx lint and builds.
- Verify styling changes across token libraries, light and dark schemes, `sm`/`md`/`lg` density, keyboard focus, and reduced motion.

## Adding a helper or primitive

Add a helper to `@design-system/styles` only when it is reused across components or encodes a design-system rule.
Add shared markup, behavior, and compiled CSS as a generic design-system component through `ds-manager`, or as a domain-aware shared widget component through `widget-kit-manager`.
Use the owning skill's placement rules, add stories and package docs, update the relevant `docs/index.md` files, and link new documents from the root docs index.
