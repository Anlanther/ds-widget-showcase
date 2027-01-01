# Component Checklist

## Placement

- Reusable primitive, not an app-specific composition.
- Placed in the matching domain library under `libs/design-system/<domain>`.
- New component family gets its own Nx Angular library instead of a secondary entry point.
- New component packages are registered in `tools/module-federation/shared.ts` so the showcase host and widget remotes share one singleton instance.
- No circular package dependencies or deep cross-package imports.
- Public API exported from `libs/design-system/<domain>/src/index.ts`.

## Configurability

- Public API designed before implementation.
- Reuses existing primitives instead of duplicating them.
- Composition, projection, slots, or compound components used where appropriate.
- Signal `input()`, `output()`, and `model()` APIs.
- Relevant states exposed, such as variant, size, disabled, loading, readonly, invalid, and selected.
- Apps can extend behavior through inputs, outputs, slots, and projections without forking.

## Root sizes

- Inherits surrounding density by default.
- Works at `sm` 16px, `md` 24px, and `lg` 32px.
- Components with an explicit `size` input bind `[attr.data-ds-density]="size() ?? null"` so an unset value inherits surrounding density.
- Storybook story default args do not pin `size`, and the story `size` control offers `inherit` mapped to `undefined`, so the global Storybook size control applies.
- Supports `[dsDensity]` subtree scoping and explicit `size` overrides where appropriate.
- Uses density CSS custom properties and avoids hardcoded dimensions that break when density changes.

## Mobile and touch

- Interactive controls reach at least `--ds-touch-target-min` (44px) on coarse pointers through `ds.touch-target`, `ds.touch-target-square`, or `ds.touch-hit-area`.
- Text-entry controls use `ds.form-text-size` so inputs and native selects render at least `--ds-form-font-size-min` (16px) on coarse pointers and below `sm`.
- Pointer and hover media use `ds.pointer-coarse` and `ds.hover-capable`; active and focus states remain visible on touch devices.
- Responsive structure uses `ds.breakpoint-down`, `ds.breakpoint-up`, `DS_BREAKPOINTS`, `dsBreakpointDownQuery`, `dsBreakpointUpQuery`, and `DsMediaQueryService` instead of direct viewport reads or duplicated breakpoints.
- Overlay panels are viewport-capped and scrollable, menus clamp inside the viewport, and dialogs present as bottom sheets below `sm`.
- Resizable dialogs keep eastern, southern, and corner `role="separator"` handles with pointer capture, keyboard arrows, `Home` and `End`, accessible names, and min, max, and current values; maximize expands to the safe viewport area and restores the remembered size.
- Below `sm`, dialog resize and maximize controls are hidden, explicit dimensions are ignored, body scrolling and safe areas remain intact, and `fill` layouts still scroll internally.
- Full-height and bottom-anchored surfaces use `100dvh` with an `@supports` fallback and the safe-area helpers.
- Touch drag uses pointer events or explicit move controls when desktop uses HTML5 drag-and-drop, and no essential action depends on hover.
- Essential controls remain reachable without horizontal page overflow at 320px width, and toolbars or action rows wrap or stack.
- Mobile Storybook viewports cover the component, and coarse-pointer emulation verifies targets, form text size, and viewport containment.

## Design tokens

- All visual styling uses semantic `--ds-*` CSS custom properties from `@design-system/tokens`.
- Categorical accents use `accents` palette keys resolved to `--ds-accent-color-<key>` with neutral fallback for missing, unknown, or unsafe keys, not semantic status tones; unset accent inputs render without an accent.
- Accent lines and similar indicators use `--ds-accent-width` instead of hardcoded widths, and accent keys do not style progress or slider tracks.
- No hardcoded colors, fonts, radii, shadows, or design spacing.
- Does not depend on current token values or assume a single token library palette.
- Renders correctly with every token library in `DS_THEMES` in both light and dark color schemes, and under the global Storybook theme, color scheme, and size toolbar controls.
- Works when tokens or density scales are overridden through `provideDesignSystem({ tokens, densityScales })`, `DsDesignSystemService.setThemeTokens()`, or `DsDesignSystemService.setDensityScale()`.
- New shared theme values are added to every file in `libs/design-system/tokens/themes/` with matching keys, including matching `dark` override keys.
- New shared dimensions are added to `libs/design-system/tokens/density.json`.
- Generated files are produced with `npx nx run design-system-tokens:generate` and not edited by hand.

## Angular and SCSS

- Follows `.github/instructions/angular-instructions.md`: standalone with no `standalone: true`, no explicit `changeDetection` because `OnPush` is the default in Angular v22+, and host bindings in the `host` object.
- Signals and `computed()` used for state; `inject()` used for DI.
- Native control flow and `class`/`style` bindings used instead of `ngClass`/`ngStyle`.
- Date and time behavior uses `DateService` and `dsDate`; no native Date APIs, direct Luxon, or `DatePipe` logic in TypeScript.
- Large or multi-responsibility components are split into focused subcomponents under `<component-family>/components/<subcomponent-name>/` folders, with colocated `.html` and `.scss` files and the parent component remaining the public entry point.
- Templates and styles kept in `.html` and `.scss` files with relative `templateUrl` and `styleUrl`, except template-free primitives.
- Component SCSS loads `@use "index" as ds;` from `@design-system/styles` and uses shared mixins and functions for focus rings, surfaces, tones, typography, transitions, reduced motion, breakpoints, and density-relative sizes.
- Component SCSS does not duplicate focus ring, tone map, surface, typography, reset, or transition recipes.
- Selectors use the `ds-` prefix and files use kebab-case.
- No `any`; use `unknown` when needed.

## Accessibility and forms

- Test attributes follow `.github/instructions/test-ids-instructions.md`; components that render an interactive target either expose a `testId` input for list items or forward a `data-test` attribute to the target element.

- Semantic HTML and appropriate ARIA roles and state.
- Accessible names for controls, icon-only buttons, maximize and restore actions, and resize separators.
- Resize handles use pointer move, up, and cancel handling with viewport and minimum clamping, and maximize returns focus and state cleanly.
- Complete keyboard behavior and visible focus.
- Focus managed on open, close, and removal.
- Disabled content not keyboard reachable.
- `ControlValueAccessor` for form controls with disabled, readonly, required, invalid, and touched handling.
- Reduced motion respected for animation.
- Contrast checked for the current tokens.
- Overlay and disclosure components use shared infrastructure and appropriate modal and disclosure semantics.

## Stories, documentation, and validation

- Colocated `<component>.stories.ts` added or updated with key states and variants, including resizable, maximized, and fill dialog stories when dialog behavior changes.
- `parameters.docs.description.component` opens with a short description and includes the `### When to use`, `### When not to use`, `### How to use`, and `### Related` headings; `npm run storybook:docs:check` passes.
- Storybook story canvas and generated Docs page render without errors, controls work, and callbacks log to the Actions panel.
- Accent stories cover multiple configured accent keys, the neutral fallback, and the no-accent default, including every token library in light and dark schemes and all three densities.
- Package component doc updated in `libs/design-system/<domain>/docs/` with inputs, outputs, and behavior.
- Icon changes place each built-in definition in exactly one category under `libs/design-system/icons/src/lib/categories/` and keep `DS_ICON_CATEGORIES` and `DS_DEFAULT_ICONS` in sync.
- Icon changes update `libs/design-system/icons/docs/design-system-icons.md` and pass `npx nx build design-system-icons`.
- Package and root `docs/index.md` kept current through the `doc-manager` workflow.
- Package `README.md` kept current through the `readme-manager` workflow.
- Tokens regenerated and checked if changed.
- Lint and build pass for every affected package, widget remote, and `showcase` using the commands in `../SKILL.md`.
- `npm run lint:styles` passes with no new exceptions.
- When the component affects showcase or widget visuals, `npm run test:visual` passes and any snapshot updates are reviewed.
- Verified in the shared workspace Storybook, where `@storybook/angular-vite` provides in-process metadata extraction without Compodoc, and when used by a widget in showcase served with the relevant widget remotes.
- Verified at all three root sizes, with every token library in light and dark color schemes, and with token and density overrides.
- Verified interaction, keyboard, accessibility, and reduced-motion behavior.
- Verified mobile portrait and landscape behavior with coarse-pointer emulation, 44px touch targets, 16px text-entry text, viewport-contained overlays, and no horizontal overflow.
- Tests added for component complexity when test targets exist.
