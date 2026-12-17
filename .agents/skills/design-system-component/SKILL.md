---
name: design-system-component
description: Plans, places, and constructs reusable components in the Nx Angular design system. Covers package placement, highly configurable APIs, root size (16px/24px/32px) scaling, token-driven styling that survives design system changes, accessibility, documentation, and validation. Use when adding, moving, or refactoring components under libs/design-system.
---

# Design System Component

Use this skill when adding, moving, or refactoring a component in the design system.
Read `AGENTS.md` and `.github/instructions/angular-instructions.md` first.
Paths are relative to the project root unless they point under `references/`.

## 1. Decide whether and where it belongs

- If the component contains product rules, data fetching, routing, or business copy, keep it in an app or feature library.
- Tokens and icon definitions belong in `@design-system/tokens` and `@design-system/icons`, not the Angular UI package.
- Reusable Angular components belong in `@design-system/ui`, grouped by domain in secondary entry points:
    - Primary `src/lib/components` for simple primitives.
    - `forms` for form controls and `ControlValueAccessor` components.
    - `overlays` for dialogs, menus, popovers, and other overlay based components.
    - `layout` for layout primitives.
    - Add new secondary entry points for new families when needed, for example `disclosure` or `pickers`.
- Do not create one Nx library per component.
  Use a secondary entry point while components share dependencies, release cadence, and ownership.
  Extract a separate Nx library only for a real boundary such as a heavy optional dependency, separate ownership or release, non-Angular consumption, or enforced Nx tag boundaries.
- Keep dependencies acyclic. Secondary entry points import primary symbols through `@design-system/ui` and must never deep-import another entry point.
- Read `references/placement-guide.md` for the placement table and extraction steps.

## 2. Requirements for every component

### Highly configurable

Design the public API before writing files.
Prefer composition, content projection, slots, and compound child components over large lists of configuration inputs.
Use signal `input()`, `output()`, and `model()` APIs; expose two-way state with `model()` and actions with `output()`.
Support relevant states such as variant, size, disabled, loading, invalid, selected, and accessible labelling.
Reuse existing primitives and tokens rather than duplicating behavior.
Expose reusable primitives and extension points so apps can compose their own flows without forking a component.

### Three root sizes

Every app configures its component size at the top level, and every component must support all three sizes:

- `sm` = 16px
- `md` = 24px
- `lg` = 32px

Root configuration uses `provideDesignSystem({ density: 'sm' | 'md' | 'lg' })`.
A component must inherit the surrounding density by default and scale its spacing, typography, icons, and dimensions from density tokens.
Do not hardcode pixel sizes that break when the root size changes.
Only set `data-ds-density` on a component host when the component exposes an explicit `size` input; omit it when `size` is unset so it inherits the root or subtree density.
Support optional subtree scoping with `[dsDensity]` and per-component `size` overrides.
Verify every component at all three sizes before considering it complete.

### Tokens may change

The main design system may change colors, spacing, fonts, radii, shadows, icon sets, and other values at any time.
Never branch on or hardcode current token values.
Consume semantic CSS custom properties from `@design-system/tokens` for all visual styling.
Never hardcode hex colors, font families, radii, shadows, or design spacing in component SCSS or TypeScript.
When a new shared value is required, add it to `libs/design-system/tokens/tokens.json` and run `npx nx run design-system-tokens:generate`.
Do not edit generated defaults or `tokens.css` by hand.
Verify that components still render correctly when token values are overridden through `provideDesignSystem({ tokens })` or `setThemeTokens()`.

## 3. Conventions and construction

- Standalone components only; do not set `standalone: true`.
- Use `ChangeDetectionStrategy.OnPush`, signals, `computed()`, and `inject()`.
- Use native control flow and `class`/`style` bindings, not `ngClass` or `ngStyle`.
- Split components into `.ts`, `.html`, and `.scss` files with relative `templateUrl` and `styleUrl`.
- Follow `AGENTS.md`: no em dashes, and one Markdown sentence per line in long docs.
- Form controls implement `ControlValueAccessor` and handle disabled, readonly, required, invalid, and touched states.
- Overlay components use a shared overlay foundation for portal mounting, positioning, dismissal, focus handling, and scroll locking instead of component-local positioning.
- Keep accessibility first: semantic HTML, accessible names, keyboard behavior, focus management, ARIA state, reduced motion, and correct contrast.
- Component source locations:
    - Primary: `libs/design-system/ui/src/lib/components/<component>/`.
    - Secondary: `libs/design-system/ui/<entry-point>/<component>/`.
    - Export from the matching `src/index.ts` or `<entry-point>/public-api.ts`.
- New secondary entry points need `ng-package.json`, `public-api.ts`, a path alias in `tsconfig.base.json`, and include patterns in `libs/design-system/ui/tsconfig.lib.json`.
  Follow `libs/design-system/ui/layout/` as the reference and read `references/placement-guide.md`.

## 4. Validate

1. Regenerate and check tokens when changed:
    ```sh
    npx nx run design-system-tokens:generate
    npx nx run design-system-tokens:check-generated
    ```
2. Lint:
    ```sh
    npx nx run-many -t lint -p design-system-tokens,design-system-icons,design-system,showcase
    ```
3. Build:
    ```sh
    npx nx run-many -t build -p design-system-tokens,design-system-icons,design-system,showcase --skip-nx-cache
    ```
4. Verify the component at `sm` 16px, `md` 24px, and `lg` 32px, including keyboard and accessible states.
5. Verify it with modified token values and with reduced motion where relevant.
6. Update docs with the doc-manager workflow, including `docs/design-system-components.md` and `docs/index.md` when applicable.
7. Add tests appropriate to the component complexity; the workspace currently has no configured test targets.

Use `references/component-checklist.md` as the final completion checklist.
