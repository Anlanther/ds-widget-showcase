# Styling Instructions

Applies to SCSS, Sass helpers, and visual styling in apps, widgets, and libraries.

- Style with semantic `--ds-*` tokens from `@design-system/tokens`.
- Use categorical accent tokens (`--ds-accent-color-<key>`) for identity colors such as card accent lines; do not use semantic status tones (`success`, `warning`, `danger`, `info`) for identity colors.
- Use `--ds-accent-width` for accent lines and similar indicators instead of hardcoded widths or progress and slider tracks.
- Use `ds-card` `accentTone` for top card accent lines instead of custom pseudo-elements or `border-top` overrides.
- Do not hardcode colors, rgb or hsl values, font families, radii, shadows, or design spacing.
- Use design-system components and primitives before custom markup, including `ds-card`, `ds-header`, `ds-empty-state`, `ds-banner`, `ds-icon-tile`, `ds-page-header`, `ds-stack`, `ds-inline`, `ds-grid-list`, `ds-nav-list`, `ds-tabs`, `ds-badge`, `ds-icon`, and `ds-button`.
- Render widget loading, error, and empty states inside `app-widget-content` with `ds-empty-state` and both `[fill]="true"` and `[framed]="true"` so they fill the content body; see `docs/loading-states.md`.
- Choose controls by intent: use `ds-tabs` for navigable peer sections or page destinations, `ds-button-toggle-group` for a mutually exclusive local mode inside a widget or toolbar, `ds-button` for commands and actions, and filter controls for narrowing data. Do not restyle buttons to look like tabs; see docs/design-system.md.
- Load shared Sass helpers with `@use "index" as ds;` and use them for focus rings, typography, surfaces, tones, transitions, reduced motion, breakpoints, density-relative sizes, button resets, interactive rows, touch targets, mobile form text, hover and pointer media, and safe areas.
- Use `pointer-coarse` and `hover-capable` instead of raw pointer or hover media queries, and use `touch-target`, `touch-target-square`, `touch-hit-area`, and `form-text-size` instead of fixed mobile dimensions.
- Use `100dvh` with an `@supports` fallback and the safe-area helpers for full-height or bottom-anchored surfaces.
- Style resizable dialogs with token-only surfaces, handle hit areas, focus rings, and transitions; expose pointer, keyboard, and move-handle behavior above `sm`, clamp dimensions and position against the viewport and minimum sizes, keep maximize inside the safe viewport area, and hide resize and maximize controls below `sm`.
- Keep dialog fill layouts free of body padding and body scroll so host-owned window frames and embedded widgets use their own internal scrolling, and never use native CSS `resize` for dialog sizing.
- Keep widget frame variants token-only: workspace frames own placement chrome, window frames own the visible dialog surface and move/maximize/close controls while frameless `ds-dialog` owns overlay geometry, and preview frames mirror host presentation without management actions.
- Configure the `libs/design-system/styles/scss` Sass include path when creating an app, widget remote, or Angular package: set `stylePreprocessorOptions.includePaths` in `rspack.config.ts` and `lib.styleIncludePaths` in `ng-package.json`.
- Include `@include ds.base-reset;` in global app and widget stylesheets instead of duplicating resets.
- Use `@use` and `@forward` only; do not use `@import` or `@extend`.
- Keep local component SCSS to composition, positioning, and screen-specific layout.
- Markdown and prose styles belong with the renderer that owns them, such as `wk-markdown` in `libs/widget-kit/chat`, using semantic tokens and `@design-system/styles` mixins; do not add global markdown CSS to apps or themes, and scope decorated DOM under a prefixed class when `ViewEncapsulation.None` is required.
- Style AG Grid through the Theming API: use `dsGridTheme` or `createDsGridTheme()` from `@widget-kit/grid` with `--ds-*` variables, and add reusable grid styling as a `createPart()` theme part in `libs/widget-kit/grid/src/lib/theming/ds-grid-theme.ts`.
- Keep AG Grid's pagination panel aligned with `ds-paginator` through the shared theme part and locale config; register `LocaleModule` when binding `dsGridLocaleText` and `PaginationPageNumbersModule` for the `pageNumbers` panel.
- Call `refreshGridForDensity(api)` when design-system density changes, and give grid hosts a definite height in flex layouts using `flex: 1 1 auto`, `align-self: stretch`, and `min-height: 0` rather than percentage height.
- Style charts through `@widget-kit/chart` (`WkChart`, `createDsChartTheme()`, and `resolveChartOptions()`) with design-system tokens instead of hardcoding chart colors, fonts, radii, or spacing; keep widget SCSS to chart host sizing with a definite height and do not override Highcharts SVG styles with `::ng-deep` or `!important`.
- Keep Highcharts credits enabled by default; change `WK_CHART_LICENSE_ACTIVE` or use `provideWkChartConfig()` only when a license is in place.
- Do not use `::ng-deep` or `!important`; fix specificity with component inputs, host bindings, or CSS custom properties, including for AG Grid.
- Add a shared mixin only when it is reused or encodes a design-system rule; add shared markup and behavior as a generic design-system component through `ds-manager`, or as a domain-aware shared widget component in `libs/widget-kit/<domain>` through `widget-kit-manager`.
- Run `npm run lint:styles` and build affected projects after styling changes.
- Run `npm run test:visual` when showcase or widget visuals change, and run `npx nx run widgets-grid-demo:e2e` plus `tests/widgets/grid-demo.spec.ts` for grid theming, pagination, editing, and workspace changes; update snapshots with `npm run test:visual:update` only for reviewed intentional changes.
- Verify affected surfaces across token libraries, light and dark schemes, `sm`/`md`/`lg` density, keyboard focus, reduced motion, and coarse-pointer mobile viewports where interactive controls or overlays change; follow `.github/instructions/mobile-instructions.md` for the full mobile rule set.
- Verify resizable dialogs across themes and densities for handle hit areas, focus rings, viewport clamping, maximize and restore, fill scrolling, and bottom-sheet behavior below `sm`.
