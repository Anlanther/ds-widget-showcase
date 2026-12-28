# Styling Review Checklist

Use this when reviewing or migrating stylesheets or deciding between a mixin, a primitive, and local CSS.

## Replace duplicated recipes

| Existing pattern                                                        | Use instead                                                                                                                                     |
| ----------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| Focus outline plus offset and optional focus shadow                     | `@include ds.focus-ring(...)` or `@include ds.focus-visible(...)`                                                                               |
| Border, radius, background, shadow, color surface recipe                | `@include ds.surface(...)`                                                                                                                      |
| Repeated tone `[data-tone]` blocks                                      | `@include ds.tone-variants(...)` or `@include ds.host-tone-variants(...)`; prefer `ds-icon-tile` in templates                                   |
| Heading, body, muted, subtle, label, uppercase, truncation declarations | `@include ds.heading-*()`, `ds.muted-text()`, `ds.subtle-text()`, `ds.eyebrow()`, `ds.truncate()`                                               |
| Hand-written transition lists and `prefers-reduced-motion` overrides    | `@include ds.transition(...)` or `@include ds.reduced-motion { ... }`                                                                           |
| Media queries with repeated pixel breakpoints                           | `@include ds.breakpoint-down(...)` or `ds.breakpoint-up(...)`                                                                                   |
| Raw `pointer: coarse` or `hover: hover` media queries                   | `@include ds.pointer-coarse` or `@include ds.hover-capable`                                                                                     |
| Fixed mobile touch dimensions or pseudo-element hit targets             | `@include ds.touch-target`, `ds.touch-target-square`, or `ds.touch-hit-area`                                                                    |
| Fixed font size on inputs or native selects                             | `@include ds.form-text-size`                                                                                                                    |
| Raw `100vh` full-height layout or direct `env(safe-area-inset-*)`       | `100dvh` with an `@supports` fallback and `ds.safe-area-*` helpers                                                                              |
| `calc(var(--ds-size-base) * N)` multipliers                             | `ds.size(N)`                                                                                                                                    |
| Button reset plus hover, focus, disabled row states                     | `@include ds.reset-button()`, `@include ds.interactive-item()`, `@include ds.focus-visible(...)`                                                |
| Document, box-sizing, form font, and selection resets                   | `@include ds.base-reset` in the global stylesheet                                                                                               |
| Centered empty, loading, or error state with title, message, and action | `ds-empty-state` with projected actions                                                                                                         |
| Warning or danger callout with optional icon and action                 | `ds-banner` with `dsBannerAction` projection                                                                                                    |
| Page or section heading group with description and end content          | `ds-page-header` or typography mixins                                                                                                           |
| Card, dialog, sheet, or widget heading with icon, subtitle, and actions | `ds-header` with `dsHeaderAction` projection                                                                                                    |
| Icon in a tone-colored tile                                             | `ds-icon-tile`                                                                                                                                  |
| Flex column or row layout with gap and alignment                        | `ds-stack` or `ds-inline`                                                                                                                       |
| Grid of cards or form fields                                            | `ds-grid-list` and `ds-grid-tile` including numeric gutter steps                                                                                |
| Workspace or section navigation list                                    | `ds-nav-list`, using `collapsed` for compact rails                                                                                              |
| Card with a primary open action and secondary icon buttons              | `ds-card` with `interactive`, `ariaLabel`, `disabled`, and `cardClick`; keep secondary actions in the header action or footer slots             |
| Category or identity accent line on a card                              | `ds-card` with `accentTone` resolving to `--ds-accent-color-<key>` with neutral fallback; never reuse semantic status tones for identity colors |
| Accent line or indicator thickness                                      | `var(--ds-accent-width)` instead of a hardcoded width; do not apply it to progress or slider tracks                                             |
| Remote or component loading panel                                       | `ds-empty-state` with `loading`, plus `fill` and `framed` for full-body widget states; see `docs/loading-states.md`                             |

## Keep local styles small

Local SCSS may keep:

- host display, size, positioning, and stacking needed to place the component
- layout composition that is specific to one screen and not handled by `ds-stack`, `ds-inline`, or `ds-grid-list`
- CSS custom properties that expose a documented component input or internal sizing hook
- third-party integration rules when a library has no token-driven API

Local SCSS must not:

- hardcode colors, fonts, radii, shadows, or design spacing
- use native CSS `resize` for dialog sizing or hide resize and maximize controls only visually when they should not be interactive
- use `@import`, `@extend`, `::ng-deep`, or `!important`
- duplicate tokens, focus rings, surfaces, tone maps, typography recipes, resets, or empty states
- hide focus states or omit reduced-motion handling for transitions and animations
- leave hover-only styling ungated or hide essential controls behind hover or overflow at narrow widths
- hardcode touch target sizes or form font sizes instead of using the shared tokens and mixins

## Validation matrix

Check affected surfaces at:

- all token libraries in `DS_THEMES`
- light and dark color schemes
- `sm` 16px, `md` 24px, and `lg` 32px density
- keyboard focus and accessible names
- reduced-motion preference
- runtime token and density overrides, including accent key replacement and custom accent additions, when the change touches tokens or dense layouts
- accent palette keys, neutral fallback, and the no-accent default when the change touches categorical accents or indicator widths
- coarse-pointer mobile portrait and landscape viewports, with 44px touch targets, at least 16px text-entry text, viewport-contained overlays, and no horizontal overflow at 320px width
- resizable dialog handle hit areas, focus rings, viewport clamping, maximize and restore, fill scrolling, and bottom-sheet behavior with hidden resize and maximize controls below `sm`

Run:

```sh
npm run lint:styles
npx nx run-many -t lint -p <affected-projects>
npx nx run-many -t build -p <affected-projects>
npm run test:visual
```

Only update visual snapshots with `npm run test:visual:update` when the visual difference is intended and reviewed.
