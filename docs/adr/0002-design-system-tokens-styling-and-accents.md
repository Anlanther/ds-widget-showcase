# ADR 0002: Design System Packages, Tokens, Styling, and Accents

## Status

Accepted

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

The original `libs/design-system/ui` held every component family, coupling ownership, build size, and releases.
Tokens and icons must be consumable without Angular, and hand-maintained TypeScript and CSS would drift.
Styling was duplicated across showcase and widgets with no shared Sass layer, linting, or visual baseline.
Design system packages share contracts and must release together.
App cards also need category accent identity that stays separate from semantic status tones, and app categories need a canonical registry.

## Decision

### Domain packages

- Split the Angular design system into domain Nx libraries under `libs/design-system/`; `@design-system/ui` owns the provider, service, density directive, and foundational primitives, alongside packages for navigation, forms, overlays, layout, data, disclosure, pickers, and pipes.
- Each package owns `project.json`, `package.json`, `ng-package.json`, `src/index.ts`, `README.md`, and `docs/`; import from the owning package through its public API and never through deep source imports.
- Create a new component package when a family needs independent ownership or build boundaries instead of adding secondary entry points.
- Keep the shared hierarchy model in `@design-system/tree`; `@design-system/tree` also owns checkbox tree, checkbox tree summary, and tree select and may depend on `@design-system/overlays`, while `@design-system/data` consumes the hierarchy core for tree tables and grouped tables.

### Framework-agnostic tokens and icons

- Keep `@design-system/tokens` and `@design-system/icons` free of Angular dependencies; `@design-system/ui` re-exports both contracts.
- Treat `libs/design-system/tokens/themes/*.json` and `density.json` as token sources and generate `src/lib/generated/themes/` (per-theme token modules, shared density scales, and an index barrel), `tokens.css`, `base.css`, and `themes/<id>.css` with `libs/design-system/tokens/scripts/generate.mjs` (implemented by modules under `scripts/lib/`); `tokens.css` stays the aggregate entry point while `base.css` plus `themes/<id>.css` lets consumers ship only the token libraries they switch between.
- Commit generated artifacts, validate required theme sections, matching token keys across token libraries, matching dark overrides, density keys, non-empty colour values, and non-empty accent maps, expose `design-system-tokens:generate` and `:check-generated` in CI, and never hand-edit generated files.
- Add `touchTargetMin: 44px` and `formFontSizeMin: 16px` to every density scale as `--ds-touch-target-min` and `--ds-form-font-size-min`, and export `DS_BREAKPOINTS`, `dsBreakpointDownQuery`, and `dsBreakpointUpQuery` from `@design-system/tokens`.

### Shared styles and primitives

- Keep `@design-system/styles` as a Sass-only package exporting `./scss` with the `sass` export condition, tagged `type:styles`, joining the `design-system` release group, and excluded from Module Federation shared runtime config.
- Helpers emit only `var(--ds-*)` custom properties, covering focus, typography, surface, tone, layout, motion, density sizes, breakpoints, accessibility, interaction (`touch-target`, `touch-target-square`, `touch-hit-area`, `form-text-size`, `pointer-coarse`, `hover-capable`), safe areas, and a base reset with `text-size-adjust: 100%`.
- Consume the styles package through `lib.styleIncludePaths` in `ng-package.json` and `stylePreprocessorOptions.includePaths` in `rspack.config.ts`, using Sass modules with `@use` and `@forward` and never `@import` or `@extend`.
- Add and extend design system primitives where shared markup is needed, including stack/inline/grid layout, `ds-icon-tile`, `ds-empty-state`, `ds-banner`, `ds-page-header`, `ds-card` primary-action overlay, and `ds-nav-list` collapsed and accessible states.
- Enforce token-only styling with `stylelint.config.mjs` and `npm run lint:styles`, rejecting raw colours, untokenized fonts, radii and letter spacing, `@import`, `@extend`, `!important`, deep selectors, and duplicate declarations or selectors.
- Keep minimal Playwright visual baselines for the authorize page, the Apps Directory and My apps views, and the messaging workspace.

### Configurable accent palette and app categories

- Add an open-ended `accents: Record<string, string>` token group to `DsThemeTokens`, emitting `--ds-accent-color-<key>` for `:root`, every token library, and light and dark selectors, and allow runtime replacement or extension via `setThemeTokens({ accents })`.
- Use generic colour or palette keys, never business category names, and ship a broad default palette with matching dark overrides in every bundled token library.
- Add `accentWidth` to `density.json` (`sm` 2px, `md` 3px, `lg` 4px) generating `--ds-accent-width`, used for card accent lines and accent indicators rather than progress or slider tracks.
- Add an optional `accentTone` input to `ds-card` that renders no line for `undefined`, resolves the key safely to `var(--ds-accent-color-<key>, ...)`, and renders the line with a `::before` pseudo-element so layout and variant behavior stay unchanged.
- Keep the canonical category registry in `configuration/app-categories.json` with `defaultCategory` (`General`) and entries of stable `id`, canonical `label`, and `accentTone`; store canonical labels as app `category` values.
- Validate the registry and app seed categories in tooling and backend catalog writes (HTTP `400` for unknown categories), normalize legacy non-canonical categories to the matching canonical label or default rather than dropping apps, and expose the registry through `GET /api/app-categories` consumed by a route-scoped `AppCategoriesStore` rather than a cross-root JSON import.
- Replace the free-text category field in the app editor with a `ds-select` backed by the registry, and resolve card accents through `AppCategoriesStore`, falling back to neutral.

### Fixed-group release

- Define one Nx release group `design-system` with a `fixed` relationship for tokens, icons, core UI, styles, and all component packages, released at the same version.
- Run the workspace build as the pre-version command, give each project an `nx-release-publish` target with its package root under `dist/{projectRoot}`, and read versions from git tags with an on-disk fallback.
- Non-design-system libraries such as `date-service` and mock service packages publish separately, and local publishing mirrors the release group and can target the local Verdaccio registry.

## Alternatives considered

- **Keep one `@design-system/ui` library or use secondary entry points** - rejected because ownership, build size, and release coupling would not improve.
- **One library per component** - rejected because it fragments related components and adds project overhead.
- **Bundle tokens and icons inside `@design-system/ui`** - rejected because non-Angular consumers would need Angular.
- **Hand-maintain token artifacts or generate them only at consumer build time** - rejected because parallel files drift and consumers could diverge.
- **Inject token CSS only at runtime** - rejected because first paint would wait for JavaScript.
- **Keep shared SCSS partials inside showcase or each widget** - rejected because remotes cannot import showcase code.
- **Version each design system package independently** - rejected because cross-package peers could drift.
- **Reuse semantic status tones for category accents** - rejected because identity colours would collide with status meaning.
- **Raw CSS colours or business category names as token keys** - rejected because they break token-only theming and product-agnostic design system boundaries.
- **Keep free-form app category strings** - rejected because arbitrary values cannot map reliably to accents.

## Consequences

- Every component family has an independent project, build target, package, and docs, while design system versions stay aligned across releases.
- Token changes require editing JSON sources and regenerating artifacts, and every token library must keep matching keys and dark overrides.
- Consumers must configure the Sass include path, and styling is enforced through lint and visual baselines.
- Accents are configurable, theme-aware, and runtime-overridable, and app categories are canonical across seeds, backend writes, and the editor.
- App cards load categories asynchronously and briefly fall back to neutral until the registry resolves.

## References

- [design-system.md](../design-system.md)
- [design-system-development.md](../design-system-development.md)
- [styling.md](../styling.md)
- [local-registry.md](../local-registry.md)
- [design-system-tokens.md](../../libs/design-system/tokens/docs/design-system-tokens.md)
- [design-system-styles.md](../../libs/design-system/styles/docs/design-system-styles.md)
- [design-system-components.md](../../libs/design-system/ui/docs/design-system-components.md)
- [app-categories.md](../../configuration/docs/app-categories.md)
- [styling-instructions.md](../../.github/instructions/styling-instructions.md)
- [styling-manager skill](../../.agents/skills/styling-manager/SKILL.md)
- [ds-manager skill](../../.agents/skills/ds-manager/SKILL.md)
- `libs/design-system/tokens/scripts/generate.mjs`
- `libs/design-system/tokens/scripts/lib/`
- `configuration/app-categories.json`
- `stylelint.config.mjs`
- `nx.json`
