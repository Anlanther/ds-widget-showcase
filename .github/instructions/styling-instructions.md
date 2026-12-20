# Styling Instructions

Applies to SCSS, Sass helpers, and visual styling in apps, widgets, and libraries.

- Style with semantic `--ds-*` tokens from `@design-system/tokens`.
- Do not hardcode colors, rgb or hsl values, font families, radii, shadows, or design spacing.
- Use design-system components and primitives before custom markup, including `ds-card`, `ds-empty-state`, `ds-banner`, `ds-icon-tile`, `ds-page-header`, `ds-stack`, `ds-inline`, `ds-grid-list`, `ds-nav-list`, `ds-badge`, `ds-icon`, and `ds-button`.
- Load shared Sass helpers with `@use "index" as ds;` and use them for focus rings, typography, surfaces, tones, transitions, reduced motion, breakpoints, density-relative sizes, button resets, and interactive rows.
- Configure the `libs/design-system/styles/scss` Sass include path when creating an app, widget remote, or Angular package: set `stylePreprocessorOptions.includePaths` in `rspack.config.ts` and `lib.styleIncludePaths` in `ng-package.json`.
- Include `@include ds.base-reset;` in global app and widget stylesheets instead of duplicating resets.
- Use `@use` and `@forward` only; do not use `@import` or `@extend`.
- Keep local component SCSS to composition, positioning, and screen-specific layout.
- Do not use `::ng-deep` or `!important`; fix specificity with component inputs, host bindings, or CSS custom properties.
- Add a shared mixin only when it is reused or encodes a design-system rule; add shared markup and behavior as a generic design-system component through `ds-manager`, or as a domain-aware shared widget component in `libs/widget-kit/<domain>` through `widget-kit-manager`.
- Run `npm run lint:styles` and build affected projects after styling changes.
- Run `npm run test:visual` when showcase or widget visuals change; update snapshots with `npm run test:visual:update` only for reviewed intentional changes.
- Verify affected surfaces across token libraries, light and dark schemes, `sm`/`md`/`lg` density, keyboard focus, and reduced motion.
