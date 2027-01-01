---
name: styling-manager
description: Owns the shared SCSS layer, styling rules, and styling migrations across the design system, showcase, widget remotes, widget frame, and widget-kit libraries. Covers the @design-system/styles package, token-only styling, Sass module usage, mixins versus primitives, mobile and touch helpers, style linting, and visual verification. Use when adding, changing, reviewing, or refactoring SCSS, Sass mixins, breakpoints, touch or hover rules, shared styles, or custom visual styles anywhere in the workspace.
---

# Styling Manager

Owns visual styling outside components and keeps reusable styling in libraries instead of app code.
The guiding principle is to use design tokens, shared Sass helpers, and design-system primitives before adding local SCSS.

Read `AGENTS.md`, `.github/instructions/angular-instructions.md`, `.github/instructions/styling-instructions.md`, and `.github/instructions/mobile-instructions.md` before changing styles.
Reusable Angular components belong to `ds-manager`, shared widget components to `widget-kit-manager`, widget remotes and workbench wiring to `widget-manager`, showcase host shell and host feature styling to `showcase-host-manager`, token values to the token workflow in `ds-manager`, docs and indexes to `doc-manager`, package READMEs to `readme-manager`, and decision records to `adr-creator`.

## Index

Read only the files a step needs.

| File                             | Read when                                                                                               |
| -------------------------------- | ------------------------------------------------------------------------------------------------------- |
| `references/styles-package.md`   | Adding or changing helpers in `@design-system/styles`, its exports, include paths, or publishing setup. |
| `references/review-checklist.md` | Reviewing or migrating existing styles, choosing a primitive or mixin, or verifying visual changes.     |

## 1. Choose the right styling layer

Apply this order and stop at the first option that fits:

1. Reuse semantic `--ds-*` tokens from `@design-system/tokens` for all visual values.
2. Reuse an existing design-system component or layout primitive instead of restyling markup.
3. Use a shared mixin or function from `@design-system/styles` for repeated declarations or design-system rules.
4. Add a missing primitive or capability through `ds-manager` for generic design-system behavior, or `widget-kit-manager` for domain-aware shared widget components, when multiple surfaces need the same markup and behavior.
5. Keep local SCSS only for composition, positioning, and surface-specific layout, and keep it minimal.

Do not recreate focus rings, surfaces, tone maps, typography recipes, empty states, banners, resets, or interactions that already exist in the libraries.

## 2. Use the shared Sass package

Configure `libs/design-system/styles/scss` as a Sass include path when adding a new app, widget remote, or Angular package:

- Rspack apps and widget remotes set `stylePreprocessorOptions.includePaths` in `rspack.config.ts`.
- Angular packages set `lib.styleIncludePaths` in `ng-package.json`.
- The widget generator template includes both the include path and the shared base reset.

Load the package with the Sass module system:

```scss
@use "index" as ds;

.widget {
    @include ds.surface();
    @include ds.transition(border-color, box-shadow, background-color);
}

.widget__title {
    @include ds.heading-lg();
    @include ds.truncate();
}
```

Use `@use` and `@forward` only.
Do not use `@import` or `@extend`.
Mixins and functions must emit `var(--ds-*)` references and never copy token values.

## 3. Add or change shared helpers

Read `references/styles-package.md` before editing `libs/design-system/styles`.
Add a helper only when it is reused across components or encodes a design-system rule.
Place component markup, behavior, and shared rendered CSS in a design-system component instead of a large mixin.
Export new helpers through `scss/_index.scss`, document them in the package docs, and keep names namespace-friendly because consumers call them as `ds.<name>`.

## 4. Apply styles in apps, widgets, and shared widget components

- Include the generated token CSS in every app and widget remote's `rspack.config.ts` `styles` array before `./src/styles.scss`: `libs/design-system/tokens/tokens.css` for the all-themes aggregate, or `libs/design-system/tokens/base.css` followed by only the `themes/<id>.css` files the surface can switch between. Load `base.css` first; each theme file appends its density blocks, so density order is guaranteed within that file. Token sources, generation, and the full artifact list belong to `ds-manager`; see `libs/design-system/tokens/docs/design-system-tokens.md`.
- Use global base styles from `ds.base-reset` instead of duplicating document, box-sizing, form font, or selection resets.
- Use `ds-stack`, `ds-inline`, and `ds-grid-list` from `@design-system/layout` before writing flex or grid layout CSS.
- Use `ds-empty-state`, `ds-banner`, `ds-icon-tile`, `ds-page-header`, `ds-card`, `ds-header`, `ds-badge`, `ds-icon`, and `ds-spinner` from `@design-system/ui` before custom markup.
- Use `ds-nav-list` for navigation lists, including collapsed mode, instead of reimplementing item states.
- Use `ds-tabs` for navigable peer sections or page destinations, `ds-button-toggle-group` for mutually exclusive local modes inside a widget or toolbar, and `ds-button` for command actions; do not restyle buttons as tabs or use filter chips for view navigation.
- Use `@design-system/styles` mixins for typography, surfaces, tones, focus, transitions, reduced motion, breakpoints, truncation, button resets, interactive rows, touch targets, form text sizes, pointer and hover media, and safe areas.
- Use categorical accent tokens (`--ds-accent-color-<key>`) for identity colors such as app card accent lines instead of semantic status tones, and use `--ds-accent-width` for accent lines and similar indicators instead of per-component widths or progress and slider tracks.
- Shared widget components in `libs/widget-kit` use the same token-only rules, `@use "index" as ds;` helpers, and minimal composition SCSS, with `styleIncludePaths` configured in `ng-package.json`.
- Widget grids style AG Grid through the Theming API (`dsGridTheme` or `createDsGridTheme()` from `@widget-kit/grid`) with `--ds-*` variables, not legacy themes or widget-level overrides.
  Put reusable AG Grid styling in a `createPart()` theme part in `libs/widget-kit/grid/src/lib/theming/ds-grid-theme.ts`; the pagination part aligns AG Grid's panel with `ds-paginator`.
  Call `refreshGridForDensity(api)` when design-system density changes, register `LocaleModule` when binding `dsGridLocaleText`, and give the grid host a definite height in flex layouts through `flex: 1 1 auto`, `align-self: stretch`, and `min-height: 0` rather than percentage height.
- Keep `!important` and deep selectors out of styles. Fix specificity with component inputs, host bindings, or CSS custom properties.
- Markdown and prose styles live with the renderer that owns them, such as `wk-markdown` in `libs/widget-kit/chat`; style them with semantic tokens and `@design-system/styles` mixins, scope dynamically decorated code block DOM under a prefixed class when `ViewEncapsulation.None` is required, and never add global markdown CSS to apps or themes.
- Style charts through `@widget-kit/chart` (`WkChart`, `createDsChartTheme()`, and `resolveChartOptions()`) with design-system tokens; keep widget SCSS to chart host sizing with a definite height, do not override Highcharts SVG styles with `::ng-deep` or `!important`, and keep Highcharts credits enabled unless a license is configured.
- Use `ds.pointer-coarse`, `ds.hover-capable`, `ds.touch-target`, `ds.touch-target-square`, `ds.touch-hit-area`, and `ds.form-text-size` instead of raw media queries or fixed mobile sizes.
- Style resizable dialogs with token-only surfaces, handle hit areas, focus rings, and transitions; keep pointer, keyboard, and move-handle behavior above `sm`, viewport clamping, safe-area maximize, and zero-padding fill bodies, hide resize and maximize controls below `sm`, and keep frameless dialogs free of competing surfaces while the host-owned window frame supplies the visible surface.
- Style host-owned widget frame variants consistently: workspace placement chrome, window move/maximize/close controls, preview chrome, and widget content layout with token-only surfaces and responsive behavior.
- Use `100dvh` with an `@supports` fallback and the safe-area helpers from `_viewport.scss` for full-height or bottom-anchored surfaces.

## 5. Validate

1. Run the style linter and affected builds:
    ```sh
    npm run lint:styles
    npx nx run-many -t lint -p <affected-projects>
    npx nx run-many -t build -p <affected-projects>
    ```
2. When styles affect showcase or widgets, verify the visual matrix in a browser or with the visual suite, including `npx nx run widgets-core-grid:e2e` for widget grid theming and pagination parity, `npx nx run widgets-core-chart:e2e` for chart theming and responsive sizing, and `tests/widgets/core-grid.spec.ts` / `tests/widgets/core-chart.spec.ts` for showcase persisted widget state:
    ```sh
    npm run test:visual
    ```
    Use `npm run test:visual:update` only when the visual change is intentional.
3. Verify the affected surfaces at `sm`, `md`, and `lg` density, in every token library, and in light and dark color schemes where relevant, including accent palette keys, neutral fallback, and runtime accent overrides when accents change.
4. Verify keyboard focus, reduced motion, and accessible names remain intact.

- Verify coarse-pointer mobile behavior where interactions or overlays change, including 44px touch targets, 16px form text, viewport-contained overlays, no horizontal overflow at 320px width, and resizable dialog bottom-sheet behavior and hidden resize and maximize controls below `sm`.

6. Update docs and indexes with `doc-manager`, package READMEs with `readme-manager`, design-system component docs with `ds-manager` when primitives change, and shared widget component docs when widget-kit components change.

Read `references/review-checklist.md` for the full pre-merge checklist.
Run `showcase-rubric` when the styling change completes an app, workspace, widget or shared package change, and include its scores and core or owner requests in the report.

## 6. Report

- The styling layer chosen and why.
- Helpers, primitives, templates, or styles added, changed, or removed, with paths.
- Validation commands run and any visual, theme, density, mobile, or accessibility checks not run.
- Any visual snapshots updated and why.
