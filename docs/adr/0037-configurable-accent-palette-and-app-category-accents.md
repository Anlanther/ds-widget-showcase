# ADR 0037: Configurable Accent Palette and App Category Accents

## Status

Accepted

## Date

2026-12-26

## Scope

- `design-system`
- `tokens`
- `card`
- `showcase`
- `local-backend`
- `configuration`
- `tooling`

## Context

Application cards in showcase need a top accent line that distinguishes apps by category.
The current semantic tones in `colors` cover a small fixed set of meaning-bearing colors (`primary`, `success`, `warning`, `danger`, `info`, and similar) that carry status semantics rather than identity.
Repurposing those tones for category identity would blur status meaning, limit the number of categories, and couple the design system to product category names.

The design system is product-agnostic and supports multiple token libraries, light and dark schemes, density scales, and runtime token overrides.
Accent colors therefore need to live in a configurable, extensible token palette that every token library can tune, dark mode can override, and runtime overrides can extend or replace.
The accent line width should be a shared density token because other components such as tabs and navigation indicators render similar accent strokes.

App categories were free-form strings in seeds, the local backend, and the app editor, which made reliable category-to-accent mapping impossible and allowed catalog drift.
The showcase and local backend need one canonical controlled list of categories while keeping existing app records, API payloads, and seeded apps compatible.

## Decision

### Configurable accent palette tokens

- Add an open-ended `accents: Record<string, string>` token group to `DsThemeTokens` and emit `--ds-accent-color-<key>` custom properties for `:root`, every token library, light and dark selectors.
- Use generic color or palette names for accent keys, never business category names, so the design system stays product-agnostic.
- Ship a broad default palette (19 keys including `neutral` plus distinct hues) in every bundled token library with matching `dark.accents` overrides.
- Validate accent keys as kebab-case identifiers and accent values as non-empty color strings in `libs/design-system/tokens/scripts/generate.mjs`, require matching accent keys across token libraries and dark overrides, and emit validated accent properties from runtime override CSS.
- Allow runtime overrides through `setThemeTokens({ accents: { key: "#..." } })` to replace built-in keys or add new palette keys.

### Shared accent width token

- Add `accentWidth` to `density.json` (`sm` 2px, `md` 3px, `lg` 4px) and `DsDensityTokens`, generating `--ds-accent-width`.
- Use `--ds-accent-width` for the card accent line and other accent lines or indicators.
- Align existing `ds-tabs` line indicators and `ds-nav-list` plain active indicators only after explicit visual review; do not use this token for progress or slider tracks.

### `ds-card` accent API

- Add an optional `accentTone: string | undefined` input to `ds-card`; `undefined` renders no accent line for generic card consumers.
- Resolve the key safely to `var(--ds-accent-color-<key>, var(--ds-accent-color-neutral, var(--ds-color-border-strong)))`, rejecting unsafe characters and resolving unknown keys to neutral.
- Render the line with `.ds-card[data-accent]::before` at the top of the card with `pointer-events: none`, inherited top corner radii, height from `--ds-accent-width`, and background from the resolved accent CSS variable.
- Do not change `border-top-width` or add a Sass color loop; the pseudo-element avoids layout shift and preserves variant, selected, hover, disabled, and box-shadow behavior.

### Canonical app category registry

- Add `configuration/app-categories.json` with `schemaVersion`, `defaultCategory` (`General`), and `categories` entries containing stable `id`, canonical `label`, and `accentTone` palette key.
- Include the existing category labels: `Analytics`, `Workflow`, `Reporting`, `Data Governance`, `Finance`, `Risk`, `People`, `Portfolio`, `Regulatory`, `Research`, `Trading`, `Treasury`, `Messaging`, `Developer tools`, `Assistant`, and `General`.
- Store canonical labels as app `category` values for compatibility with existing records and API payloads, matching input after trimming and case normalization.
- Map `General` to the `neutral` accent and assign a distinct accent key to each other category where possible.
- Validate the registry and reviewed `app.json` seed categories in `tools/projects/app-categories.mjs` and `tools/projects/app-seeds.mjs`, and validate create and update category payloads in `tools/local-backend/catalog.mjs` with `400` for unknown categories.
- Normalize legacy stored non-canonical categories during state normalization to the matching canonical label or the default category rather than dropping apps.
- Replace the free-text category field in `app-editor-dialog` with a `ds-select` backed by the registry, defaulting to `General`.

### Sharing the registry and app card integration

- Expose the registry through `GET /api/app-categories` and load it through the route-scoped `AppCategoriesStore` instead of importing the JSON across workspace roots, because the direct cross-root import violates Nx module boundary rules.
- Resolve each app card category through `AppCategoriesStore` and pass the configured accent key to `ds-card` through `accentTone`; unknown or missing categories fall back to neutral.
- Keep the existing category badge and `iconTone` behavior unchanged; the accent line is decorative while the badge continues to expose category text.
- All app card locations, including the Apps directory, My Apps favourites, and suggested apps, inherit the accent automatically.

## Alternatives considered

- **Reuse the seven semantic tones for category accents** - rejected because identity colors would collide with status semantics and the palette is too small for many categories.
- **Pass raw CSS colors from app configuration into `ds-card`** - rejected because raw colors bypass tokens, break light and dark schemes and runtime theming, and make `ds-card` product- or theme-aware.
- **Add a Sass loop or fixed list of color classes for accents** - rejected because it is not configurable or extensible at runtime and duplicates token values in component styles.
- **Use business category names as token keys** - rejected because the design system must remain product-agnostic and category labels belong in configuration.
- **Read the app category registry only inside showcase** - rejected because seeds, backend validation, and the client would drift; the registry and validation live with the shared configuration and backend.
- **Keep free-form category strings** - rejected because arbitrary values cannot map reliably to accents and allow catalog drift.
- **Introduce a new `border-top-width` accent variant** - rejected because it changes card layout and interacts with variant, selected, hover, and box-shadow border rules.
- **Drop legacy apps with unknown categories** - rejected because legacy data should be normalized to the default category without losing apps.
- **Import `configuration/app-categories.json` directly into showcase via tsconfig JSON support** - rejected because the cross-root import conflicts with Nx module boundaries; the authenticated endpoint and route-scoped store keep one shared source of truth.
- **Split accent widths per component or reuse progress and slider track tokens** - rejected because accent lines need a shared density-aware width token while progress and slider tracks serve different visual roles.
- **Use a dedicated component for accent lines** - rejected because the card accent is a single pseudo-element driven by a token variable rather than reusable markup.

## Consequences

### Positive

- Accent colors are configurable, extensible, theme-aware, dark-mode-aware, and runtime-overridable across the design system.
- Category identity no longer collides with semantic status tones, and new accent colors can be added through token sources or runtime overrides without component changes.
- App categories are canonical across seeds, backend writes, stored state, and the app editor, enabling reliable accent mapping and cleaner catalog data.
- App cards in every surface show the same category accent automatically, while unknown or missing categories degrade gracefully to neutral.

### Negative

- Token theme files carry a larger accent map and must keep matching keys across every token library and dark override.
- Category changes now require updating `configuration/app-categories.json` and potentially a token library palette when a new accent key is needed.
- The showcase loads the category registry asynchronously from the backend, so app cards briefly use the neutral fallback before categories resolve and the editor falls back to `General` while loading or on failure.
- Adding a new canonical category requires updating the registry, tests, and documentation and regenerating nothing in tokens unless a new accent key is introduced.

### Neutral

- `ds-card` keeps `undefined` as the no-accent default, so existing card consumers are unchanged.
- Existing `ds-tabs` and `ds-nav-list` indicator widths remain unchanged until visual review approves adopting `--ds-accent-width`.
- The local backend keeps reading `configuration/app-categories.json` through the shared `tools/projects/app-categories.mjs` module, and the endpoint exposes the same validated shape to showcase.

## References

- [design-system.md](../design-system.md)
- [design-system-development.md](../design-system-development.md)
- [styling.md](../styling.md)
- [design-system-tokens.md](../../libs/design-system/tokens/docs/design-system-tokens.md)
- [design-system-components.md](../../libs/design-system/ui/docs/design-system-components.md)
- [app-categories.md](../../configuration/docs/app-categories.md)
- [apps-directory.md](../../apps/showcase/docs/apps-directory.md)
- [widget-design-tokens.md](../../apps/showcase/docs/widget-design-tokens.md)
- [state-management.md](../../apps/showcase/docs/state-management.md)
- [local-backend.md](../../tools/local-backend/docs/local-backend.md)
- [validation.md](../../tools/projects/docs/validation.md)
- [ADR 0002: Design System Packages, Tokens, Styling, and Release](./0002-design-system-packages-tokens-and-styling.md)
- [ADR 0019: Admin-Managed App and Workspace Catalog](./0019-admin-managed-app-and-workspace-catalog.md)
- `libs/design-system/tokens/scripts/generate.mjs`
- `libs/design-system/tokens/src/lib/css.ts`
- `libs/design-system/tokens/src/lib/types.ts`
- `configuration/app-categories.json`
- `tools/projects/app-categories.mjs`
- `tools/local-backend/app-category-routes.mjs`
- `apps/showcase/src/app/features/apps/state/app-categories/app-categories.store.ts`
- `libs/design-system/ui/src/lib/components/card/card.ts`
