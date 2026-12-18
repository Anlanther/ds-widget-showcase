# Component Checklist

## Placement

- Reusable primitive, not an app-specific composition.
- Placed in the matching domain library under `libs/design-system/<domain>`.
- New component family gets its own Nx Angular library instead of a secondary entry point.
- No circular package dependencies or deep cross-package imports.
- Public API exported from `libs/design-system/<domain>/src/index.ts`.

## Configurability

- Public API designed before implementation.
- Reuses existing primitives instead of duplicating them.
- Composition, projection, slots, or compound components used where appropriate.
- Signal `input()`, `output()`, and `model()` APIs.
- Relevant variants and states exposed, such as size, disabled, loading, selected, and invalid.
- Apps can extend behavior through inputs, outputs, slots, and projections without forking.

## Root sizes

- Inherits root density by default.
- Works at `sm` 16px, `md` 24px, and `lg` 32px.
- Omits `data-ds-density` when `size` is unset so root or subtree density applies.
- Supports `[dsDensity]` subtree scoping and explicit `size` overrides where appropriate.
- Does not hardcode layout dimensions that break when density changes.

## Design tokens

- All visual styling uses CSS custom properties from `@design-system/tokens`.
- No hardcoded colours, fonts, radii, shadows, or design spacing.
- Does not depend on current token values or assume a single token library palette.
- Renders correctly with every token library in `DS_THEMES` (`indigo-slate`, `amber-sand`, `sage-mist`).
- Works when tokens are overridden through `provideDesignSystem({ tokens })` or `setThemeTokens()`.
- New shared theme values are added to every file in `libs/design-system/tokens/themes/` with matching keys.
- New shared dimensions are added to `libs/design-system/tokens/density.json`.
- Generated files are produced with `nx run design-system-tokens:generate` and not edited by hand.

## Angular and SCSS

- Standalone and `ChangeDetectionStrategy.OnPush`.
- Signals and `computed()` used for state; `inject()` used for DI.
- Native control flow and class/style bindings used.
- `.ts`, `.html`, and `.scss` files separated with relative paths.
- Selectors use the `ds-` prefix and files use kebab-case.
- No `any`; use `unknown` when needed.

## Accessibility and forms

- Semantic HTML and appropriate ARIA roles and state.
- Accessible names for controls and icon-only buttons.
- Complete keyboard behavior and visible focus.
- Focus managed on open, close, and removal.
- Disabled content not keyboard reachable.
- `ControlValueAccessor` for form controls with disabled, readonly, required, invalid, and touched handling.
- Reduced motion respected for animation.
- Contrast checked for the current tokens.
- Overlay and disclosure components use shared infrastructure and appropriate modal and disclosure semantics.

## Documentation and validation

- Package docs updated in `libs/design-system/<domain>/docs/` with inputs, outputs, and behavior.
- Package and root `docs/index.md` kept current through the doc-manager workflow.
- Package `README.md` kept current through the readme-manager workflow.
- Tokens regenerated and checked if changed.
- Lint and build pass for every affected package and `showcase`.
- Verified at all three root sizes, with every token library, and with overridden token values.
- Tests added for component complexity when test targets exist.

```sh
npx nx run design-system-tokens:check-generated
npx nx run-many -t lint -p design-system-tokens,design-system-icons,design-system,design-system-navigation,design-system-forms,design-system-overlays,design-system-layout,design-system-data,design-system-disclosure,design-system-pickers,showcase
npx nx run-many -t build -p design-system-tokens,design-system-icons,design-system,design-system-navigation,design-system-forms,design-system-overlays,design-system-layout,design-system-data,design-system-disclosure,design-system-pickers,showcase --skip-nx-cache
npx nx serve showcase
```
