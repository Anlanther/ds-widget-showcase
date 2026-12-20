# ADR 0027: Share Styling Through a Styles Package and Primitives

## Status

Accepted

## Date

2026-12-20

## Scope

- `design-system`
- `styles`
- `showcase`
- `widget`
- `widget-frame`
- `tooling`

## Context

An analysis of the styling landscape found about 2,300 lines of SCSS across showcase, widget remotes, and the widget frame, alongside about 4,700 lines in the design system packages.
No Sass features were used anywhere in the workspace.
Repeated declaration clusters and near-duplicate stylesheets had accumulated outside the libraries:

- 39 focus ring blocks across 31 files, including 7 in app, widget, and frame styles.
- Nearly duplicated page styles in `apps-directory.scss` and `my-apps.scss`.
- Near-identical widget styles in `receive-message.scss` and `message-logger.scss`, plus a repeated channel row in all three widgets.
- Shared auth shell rules duplicated in both auth pages and repeated layout rules in the three editor dialogs.
- Duplicated global body resets in showcase and every widget preview.
- Tone maps repeated in `ds-card`, `ds-avatar`, `widget-frame`, and `widget-menu`.
- Existing primitives and capabilities bypassed, such as `ds-nav-list` for `workspace-sidebar`, `ds-grid-list` for page and dialog grids, and `ds-card` interactivity for `app-card`.
- Missing primitives for layout stacks and rows, empty and error states, banners, icon tiles, and page headers.
- No shared Sass layer, no style linting, and no visual regression baseline.

The goal is to keep reusable styling in libraries, make full use of Sass for authoring reuse, and leave apps, widgets, and the frame with only small composition styles.
The design system package boundaries keep tokens framework-agnostic and keep component packages separated by domain.
Showcase and widget remotes cannot import showcase code, so shared styling must live in publishable libraries.

## Decision

1. Add a separate framework-agnostic `@design-system/styles` package at `libs/design-system/styles`.
   - It is a Sass-only, asset-built package exporting `./scss` and `./scss/*` with the `sass` export condition.
   - It uses Nx project `design-system-styles`, tags `scope:design-system` and `type:styles`, joins the fixed `design-system` release group, and is not added to the Module Federation shared runtime config.
   - Its helpers only emit `var(--ds-*)` custom properties, so runtime themes, color schemes, and density remain the source of truth.
   - Angular packages consume it through `lib.styleIncludePaths` in `ng-package.json`; apps and widget remotes consume it through `stylePreprocessorOptions.includePaths` in `rspack.config.ts`.
   - It provides focus, typography, surface, tone, layout, motion, density-size, breakpoint, accessibility, and base reset helpers.
   - Use the Sass module system with `@use` and `@forward`; do not use `@import` or `@extend`.

2. Add and extend design-system primitives where shared markup and compiled CSS are needed.
   - `@design-system/layout` adds `ds-stack` and `ds-inline`, and `ds-grid-list` accepts numeric spacing-step gutters in addition to its named presets.
   - `@design-system/ui` adds `ds-icon-tile`, `ds-empty-state`, `ds-banner`, and `ds-page-header`.
   - `ds-card` supports an interactive primary action overlay button with an accessible label and disabled state, keeping secondary controls in the header action and footer slots so nested interactive controls remain usable.
   - `ds-nav-list` adds collapsed mode, per-item accessible labels, tooltip titles, and a collapsed badge dot.
   - `ds-list-item` was left unchanged because the widget menu row kept its richer card layout and now composes `ds-icon-tile`, `ds-badge`, and shared mixins.

3. Migrate showcase, widget remotes, and the widget frame to the shared helpers and primitives.
   - Replace duplicated focus, tone, surface, typography, transition, reduced-motion, and breakpoint declarations with styles helpers.
   - Replace custom empty, loading, and error panels with `ds-empty-state`, warning and danger callouts with `ds-banner`, tone tiles with `ds-icon-tile`, page headers with `ds-page-header`, page and dialog grids with `ds-grid-list`, and the workspace navigation with `ds-nav-list`.
   - Use the shared `ds.base-reset` in showcase and widget global stylesheets.
   - Remove the app-card overlay button styles by using the `ds-card` primary-action pattern.
   - Update widget generator templates so new remotes configure the Sass include path, include the base reset, and generate minimal component SCSS.

4. Add guardrails and guidance.
   - Add `stylelint.config.mjs` and `npm run lint:styles` to reject raw colors, untokenized fonts, radii and letter spacing, `@import`, `@extend`, `!important`, deep selectors, and duplicate declarations or selectors.
   - Add a minimal Playwright visual baseline covering the authorize page, apps directory, My Apps, and the built-in messaging workspace.
   - Add the `styling-manager` skill, `.github/instructions/styling-instructions.md`, and a `docs/styling.md` guide.
   - Update the `ds-manager` and `widget-manager` skills and references for the new package and primitives, and consolidate the duplicate `design-system-component` skill directory into `ds-manager`.

## Alternatives considered

- **Put the Sass helpers in `@design-system/tokens`** - rejected by explicit decision in favor of a separate styles package so the token package stays focused on generated runtime token artifacts and the Sass authoring API has its own ownership, build, and documentation boundary.
- **Put the Sass helpers in `@design-system/ui`** - rejected because widgets, apps, and any non-Angular consumer need the helpers without depending on Angular, and because `@design-system/layout` depends only on tokens.
- **Keep shared SCSS partials inside showcase or each widget** - rejected because widget remotes cannot import showcase code, new remotes would copy the partials, and styling would remain outside libraries.
- **Replace every repeated declaration with an Angular component** - rejected because declarations such as focus rings and typography are not markup; components are used where shared markup, behavior, and compiled CSS are valuable, and mixins cover declaration-level reuse.
- **Inject a global utility-class layer instead of primitives** - rejected because the design system is component-driven and density, accessibility, and slots belong in typed Angular APIs rather than class conventions.
- **Leave custom styles in place and rely on review** - rejected because the analysis showed existing duplication and bypassed primitives that linting and visual checks can prevent from recurring.
- **Update `ds-manager` alone instead of adding a skill** - rejected because styling spans the styles package, showcase, widgets, the frame, linting, and visual tests, while `ds-manager` already owns component API, placement, and behavior work.
- **Remove dynamic visual theming in favor of Sass variables** - rejected because runtime themes, light and dark schemes, density, and overrides depend on CSS custom properties.

## Consequences

- Styling helpers have one home in `@design-system/styles`, and apps, widgets, and the frame contain only small composition styles.
- New apps, widget remotes, and Angular packages must configure the Sass include path; missing configuration fails at build time.
- The styles package requires a Sass-capable consumer, but it has no JavaScript runtime or Angular peer dependency.
- The design system owns more primitives and scan affordances, so component changes now also update stories, docs, and skills.
- Focus, typography, tone, and surface behavior stay consistent across token libraries, schemes, and densities because components and helpers share the same recipes.
- Stylelint and the visual suite add local and CI steps, and visual snapshots must be regenerated on intentional visual changes.
- The `ds-manager` skill now has a single directory and name; references to `design-system-component` were updated.
- The next validation for new primitives and style helpers is the same density, token library, scheme, accessibility, and reduced-motion matrix documented in the design-system guidance.

## References

- [ADR 0002: Split Design System into Domain Packages](./0002-split-design-system-into-domain-packages.md)
- [ADR 0003: Keep Tokens and Icons Framework-Agnostic](./0003-keep-tokens-and-icons-framework-agnostic.md)
- [ADR 0026: Use a Shared Widget Frame for Widget Shells](./0026-use-shared-widget-frame-for-widget-shells.md)
- [design-system-styles.md](../../libs/design-system/styles/docs/design-system-styles.md)
- [styling.md](../styling.md)
- [styling-instructions.md](../../.github/instructions/styling-instructions.md)
- [stylelint.config.mjs](../../stylelint.config.mjs)
- [playwright.config.ts](../../playwright.config.ts)
- [styling-manager skill](../../.agents/skills/styling-manager/SKILL.md)
- [ds-manager skill](../../.agents/skills/ds-manager/SKILL.md)
