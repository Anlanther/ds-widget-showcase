# Component Checklist

## Placement

- Reusable primitive, not an app-specific composition.
- Placed in the correct primary or secondary entry point.
- No new Nx library unless extraction criteria apply.
- No circular entry point dependencies or deep cross-entry imports.
- Public API exported from `src/index.ts` or `<entry-point>/public-api.ts`.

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
- Does not depend on current token values; works when tokens are overridden.
- New shared values are added to `tokens.json` and generated with `nx run design-system-tokens:generate`.
- Generated files are not edited by hand.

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

- Component docs updated with entry point, inputs, outputs, and behavior.
- `docs/index.md` kept current through the doc-manager workflow.
- Tokens regenerated and checked if changed.
- Lint and build pass.
- Verified at all three root sizes and with overridden token values.
- Tests added for component complexity when test targets exist.

```sh
npx nx run design-system-tokens:check-generated
npx nx run-many -t lint -p design-system-tokens,design-system-icons,design-system,showcase
npx nx run-many -t build -p design-system-tokens,design-system-icons,design-system,showcase --skip-nx-cache
npx nx serve showcase
```
