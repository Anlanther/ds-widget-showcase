# ADR 0002: Design System Packages, Tokens, Styling, and Release

## Status

Accepted

## Date

2026-12-20

## Scope

- `design-system`
- `tokens`
- `icons`
- `styles`
- `release`
- `showcase`
- `widget`
- `widget-frame`
- `tooling`

## Context

The original `libs/design-system/ui` library grew to hold every component family, which risked ownership conflicts, long builds, and coupled releases as contributions increased.
The design system must also be consumable outside Angular, including static CSS, non-Angular tooling, and future UI frameworks, so tokens and icons cannot depend on Angular decorators, dependency injection, or components.
The token package hosts multiple named token libraries with light and dark palettes plus shared density scales, and hand-maintaining matching TypeScript objects and static CSS invites key drift, invalid dark overrides, and mismatched density scales.
A styling analysis found about 2,300 lines of SCSS outside the libraries, no Sass usage, duplicated focus rings, tone maps, page styles, widget styles, auth shells, dialog layouts, and global resets, bypassed primitives, missing primitives, and no shared Sass layer, style linting, or visual regression baseline.
The design system packages depend on each other, so independent versions could let a package declare a peer range that does not match the token or icon contract it was built against.
The goal is domain-owned design system packages with independent builds, a single token source of truth, reusable styling in libraries, small composition styles in applications, and one aligned release unit.

## Decision

### Domain packages

- Split the Angular design system into domain-focused Nx libraries under `libs/design-system/`.
- `@design-system/ui` owns the provider, service, density directive, and foundational primitives, while separate packages own navigation, forms, overlays, layout, data, disclosure, and pickers.
- Each package owns its `project.json`, `package.json`, `ng-package.json`, `src/index.ts`, `README.md`, and `docs/` folder.
- Import components from the package that owns them and never through deep source imports.
- Create a new component package when a family needs independent ownership or build boundaries instead of adding secondary entry points.

### Framework-agnostic tokens and icons

- Keep `@design-system/tokens` and `@design-system/icons` framework-agnostic with no Angular dependency.
- Tokens own JSON sources, generated TypeScript definitions, and static CSS custom properties, while icons own icon definition types and the built-in SVG icon registry.
- `@design-system/ui` re-exports both contracts and owns the Angular service, provider, density directive, and components that consume them.
- Do not add Angular or UI imports to the tokens or icons packages.

### Token generation

- Treat `libs/design-system/tokens/themes/*.json` and `libs/design-system/tokens/density.json` as the token sources.
- Generate `src/lib/generated/themes.ts` and `tokens.css` from those sources with `libs/design-system/tokens/scripts/generate.mjs`, and commit the generated artifacts so builds and applications never need to run generation first.
- Validate required theme sections, matching token keys across every token library, matching dark override keys, matching density scale keys, and non-empty colour token strings during generation.
- Expose `design-system-tokens:generate` and `design-system-tokens:check-generated` targets and run the check in CI.
- Do not hand-edit generated token files or static CSS.

### Shared styling package and primitives

- Add a separate framework-agnostic `@design-system/styles` package at `libs/design-system/styles`.
- It is a Sass-only, asset-built package exporting `./scss` and `./scss/*` with the `sass` export condition, uses Nx project `design-system-styles` and tags `scope:design-system` and `type:styles`, joins the fixed `design-system` release group, and is not added to the Module Federation shared runtime config.
- Its helpers only emit `var(--ds-*)` custom properties, so runtime themes, colour schemes, and density remain the source of truth, and it covers focus, typography, surface, tone, layout, motion, density-size, breakpoint, accessibility, and base reset helpers.
- Angular packages consume it through `lib.styleIncludePaths` in `ng-package.json`, apps and widget remotes through `stylePreprocessorOptions.includePaths` in `rspack.config.ts`, and all consumers use the Sass module system with `@use` and `@forward`, not `@import` or `@extend`.
- Add and extend design-system primitives where shared markup and compiled CSS are needed: `@design-system/layout` adds `ds-stack` and `ds-inline` and `ds-grid-list` accepts numeric spacing-step gutters; `@design-system/ui` adds `ds-icon-tile`, `ds-empty-state`, `ds-banner`, and `ds-page-header`; `ds-card` supports an interactive primary action overlay button with an accessible label and disabled state; and `ds-nav-list` adds collapsed mode, per-item accessible labels, tooltip titles, and a collapsed badge dot.
- Leave `ds-list-item` unchanged because the widget menu row keeps its richer card layout and composes `ds-icon-tile`, `ds-badge`, and shared mixins.
- Migrate showcase, widget remotes, and the widget frame to the shared helpers and primitives, replacing duplicated focus, tone, surface, typography, transition, reduced-motion, and breakpoint declarations and custom panels, banners, tiles, page headers, page and dialog grids, and workspace navigation with the shared components.
- Use the shared `ds.base-reset` in showcase and widget global stylesheets, remove the app-card overlay button styles through the `ds-card` primary-action pattern, and update widget generator templates to configure the Sass include path, include the base reset, and generate minimal component SCSS.
- Add `stylelint.config.mjs` and `npm run lint:styles` to reject raw colours, untokenized fonts, radii and letter spacing, `@import`, `@extend`, `!important`, deep selectors, and duplicate declarations or selectors, plus a minimal Playwright visual baseline for the authorize page, apps directory, My Apps, and built-in messaging workspace.
- Add the `styling-manager` skill, `.github/instructions/styling-instructions.md`, and `docs/styling.md`, update the `ds-manager` and `widget-manager` skills and references, and consolidate the duplicate `design-system-component` skill directory into `ds-manager`.

### Fixed-group release

- Define one Nx release group named `design-system` with a `fixed` project relationship that includes tokens, icons, core UI, styles, and all component packages.
- Release all group members with the same version and run the workspace build as the pre-version command.
- Give each design system project an `nx-release-publish` target with its package root under `dist/{projectRoot}`, and configure each project to read its current version from git tags and fall back to the on-disk version.
- Non-design-system libraries such as `date-service` and the mock service packages publish separately, and local publishing mirrors the release group and can target the local Verdaccio registry.

## Alternatives considered

- **Keep one `@design-system/ui` library** - rejected because ownership, build size, and release coupling would worsen as component families grow.
- **Use secondary entry points inside `@design-system/ui`** - rejected because entry points still share one package version, release, and build boundary.
- **One library per component** - rejected because it fragments closely related components and adds excessive project overhead.
- **Split only at release time with multiple builds from one library** - rejected because it does not give component families independent source ownership.
- **Bundle tokens and icons inside `@design-system/ui`** - rejected because non-Angular consumers could not use the contract without pulling in Angular.
- **Make tokens Angular-only services or let each framework own its token definitions** - rejected because contracts would drift and static CSS or tooling need the same keys without runtime dependency injection.
- **Generate framework adapters for each stack now** - rejected because no second consumer exists yet and adapters can be added later on top of the agnostic contract.
- **Hand-maintain TypeScript token objects and CSS** - rejected because parallel files drift and validation is manual.
- **Inject token CSS only at runtime from JavaScript** - rejected because first paint would wait for JavaScript and could flash default styling.
- **Generate token artifacts only during each consumer build** - rejected because every app and widget would run generation and could diverge.
- **Use a third-party token transformation pipeline** - rejected as unnecessary complexity for the current token shape and validation needs.
- **Put Sass helpers in `@design-system/tokens` or `@design-system/ui`** - rejected because tokens stay focused on runtime artifacts and non-Angular consumers need styling helpers without Angular.
- **Keep shared SCSS partials inside showcase or each widget** - rejected because widget remotes cannot import showcase code and new remotes would copy the partials.
- **Replace every repeated declaration with an Angular component** - rejected because declarations such as focus rings and typography are not markup, and mixins cover declaration-level reuse.
- **Inject a global utility-class layer instead of primitives** - rejected because the design system is component-driven and density, accessibility, and slots belong in typed Angular APIs rather than class conventions.
- **Leave custom styles in place and rely on review** - rejected because the analysis showed existing duplication and bypassed primitives that linting and visual checks can prevent from recurring.
- **Update `ds-manager` alone instead of adding a styling skill** - rejected because styling spans the styles package, showcase, widgets, the frame, linting, and visual tests.
- **Remove dynamic visual theming in favour of Sass variables** - rejected because runtime themes, light and dark schemes, density, and overrides depend on CSS custom properties.
- **Version each package independently** - rejected because cross-package peers could drift and consumers would need to reconcile compatible versions.
- **Publish one combined package** - rejected because it contradicts the domain package split and loses independent ownership and build boundaries.
- **Publish manually with a release checklist** - rejected because manual ordering and version bumps are error-prone.
- **Use a workspace-wide fixed version for every project including apps** - rejected because only the design system packages form one publishable release unit.

## Consequences

### Positive

- Every component family has independent Nx projects, build targets, package names, and package-owned documentation and indexes.
- Tokens and icons can be published and consumed independently of Angular, static token CSS can paint before JavaScript boots, and generated TypeScript and CSS share one validated source of truth with CI checking for stale artifacts.
- Styling helpers have one home in `@design-system/styles`, and focus, typography, tone, and surface behaviour stay consistent across token libraries, schemes, and densities because components and helpers share the same recipes.
- Design system package versions stay aligned across releases, and local publishing mirrors the release group.

### Negative

- The workspace has more projects, `tsconfig.base.json` aliases, and cross-package dependencies to maintain in each `package.json` and `ng-package.json`.
- Token changes require editing JSON sources and running `nx run design-system-tokens:generate`, every token library must define the same keys and dark overrides, and CI fails when committed artifacts are stale.
- The styles package requires a Sass-capable consumer, and new apps, widget remotes, and Angular packages must configure the Sass include path or fail at build time.
- The design system owns more primitives and scan affordances, so component changes also update stories, docs, and skills, and visual snapshots must be regenerated on intentional visual changes.
- Every design system release builds the full group and consumers upgrade the packages together.

### Neutral

- The split produced seven new component libraries in addition to the core package.
- The tokens package build copies `tokens.css`, `density.json`, and theme sources into output, and the styles package joins the release group without joining Module Federation shared runtime config.
- The `ds-manager` skill now has a single directory and name, and references to `design-system-component` were updated.
- The next validation for new primitives and style helpers is the same density, token library, scheme, accessibility, and reduced-motion matrix documented in the design-system guidance.

## References

- [design-system.md](../design-system.md)
- [design-system-development.md](../design-system-development.md)
- [styling.md](../styling.md)
- [local-registry.md](../local-registry.md)
- [design-system-tokens.md](../../libs/design-system/tokens/docs/design-system-tokens.md)
- [design-system-styles.md](../../libs/design-system/styles/docs/design-system-styles.md)
- [libs/design-system/ui/docs/design-system-components.md](../../libs/design-system/ui/docs/design-system-components.md)
- [styling-instructions.md](../../.github/instructions/styling-instructions.md)
- [styling-manager skill](../../.agents/skills/styling-manager/SKILL.md)
- [ds-manager skill](../../.agents/skills/ds-manager/SKILL.md)
- `libs/design-system/tokens/scripts/generate.mjs`
- `stylelint.config.mjs`
- `playwright.config.ts`
- `nx.json`
- `.github/workflows/ci.yml`
