# Design System Component

Use this skill when adding, moving, or refactoring a component in the design system.
Read `AGENTS.md` and `.github/instructions/angular-instructions.md` first.
Paths are relative to the project root unless they point under `references/`.

## 1. Decide whether and where it belongs

- If the component contains product rules, data fetching, routing, or business copy, keep it in an app or feature library.
- Tokens and icon definitions belong in `@design-system/tokens` and `@design-system/icons`, not an Angular component package.
- Named token libraries live in `libs/design-system/tokens/themes/<token-library>.json`; the default is `indigo-slate`, alongside `amber-sand` and `sage-mist`.
- Reusable Angular components belong in separate Nx libraries under `libs/design-system/<domain>`, published as `@design-system/<domain>`.
  Each family has its own package so teams can own, build, and release it independently:
    - `@design-system/ui` (`libs/design-system/ui`) for the provider, service, density directive, and foundational primitives such as icons, buttons, badges, avatars, cards, progress, spinners, and ripples.
    - `@design-system/navigation` (`libs/design-system/navigation`) for lists, navigation lists, tabs, tab bars, and steppers.
    - `@design-system/forms` (`libs/design-system/forms`) for form controls and `ControlValueAccessor` components.
    - `@design-system/overlays` (`libs/design-system/overlays`) for dialogs, menus, panels, snackbars, tooltips, and shared overlay infrastructure.
    - `@design-system/layout` (`libs/design-system/layout`) for pure layout primitives.
    - `@design-system/data` (`libs/design-system/data`) for sort headers, tables, and paginators.
    - `@design-system/disclosure` (`libs/design-system/disclosure`) for accordions and expansion panels.
    - `@design-system/pickers` (`libs/design-system/pickers`) for date and time pickers.
- Do not add secondary entry points to an existing component library.
  Create a new Angular library under `libs/design-system/<domain>` for a new component family.
- Do not create one Nx library per component unless that single component has a distinct owner, release cadence, or heavy optional dependency.
  Group components that share ownership, dependencies, and release cadence in one domain package.
- Keep dependencies acyclic. Domain packages import shared primitives from `@design-system/ui`, and form/picker packages may import overlay infrastructure from `@design-system/overlays`.
  A package that only needs tokens, such as `@design-system/layout`, may depend on `@design-system/tokens` alone.
  Never deep-import another package's source files.
- Read `references/placement-guide.md` for the placement table and new-library steps.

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

The design system ships multiple named token libraries (`indigo-slate`, `amber-sand`, `sage-mist`, and more in future), and each may change colors, spacing, fonts, radii, shadows, motion, and other values at any time.
Never branch on or hardcode current token values and never assume a single palette, font, radius, or shadow.
Consume semantic CSS custom properties from `@design-system/tokens` for all visual styling.
Never hardcode hex colors, rgb colors, font families, radii, shadows, or design spacing in component SCSS or TypeScript.
When a new shared theme value is required, add the same key to every file in `libs/design-system/tokens/themes/` and run `npx nx run design-system-tokens:generate`.
When a new shared dimension is required, add it to `libs/design-system/tokens/density.json` and run `npx nx run design-system-tokens:generate`.
Do not edit generated `src/lib/generated/themes.ts` or `tokens.css` by hand.
Verify that components render correctly with every token library in `DS_THEMES`, with `provideDesignSystem({ theme })`, and with runtime token overrides through `setThemeTokens()`.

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
    - `libs/design-system/<domain>/src/lib/<component>/`.
    - Export from `libs/design-system/<domain>/src/index.ts`.
- New component libraries need `project.json`, `package.json`, `ng-package.json`, `tsconfig.json`, `tsconfig.lib.json`, `tsconfig.lib.prod.json`, `src/index.ts`, `README.md`, and `docs/index.md`.
  Also add a path alias in `tsconfig.base.json`, add `scope:design-system` and `type:ui` tags, add the project to the fixed `design-system` release group in `nx.json`, and update the root package and CI project lists.
  Follow `libs/design-system/layout/` as the reference and read `references/placement-guide.md`.
- Storybook discovers `*.stories.ts` files from every design system package through `libs/design-system/ui/.storybook`.
  If a new library lives outside `libs/design-system`, update the Storybook stories glob and TypeScript include patterns.

## 4. Validate

1. Regenerate and check tokens when changed:
    ```sh
    npx nx run design-system-tokens:generate
    npx nx run design-system-tokens:check-generated
    ```
2. Lint:
    ```sh
    npx nx run-many -t lint -p design-system-tokens,design-system-icons,design-system,design-system-navigation,design-system-forms,design-system-overlays,design-system-layout,design-system-data,design-system-disclosure,design-system-pickers,showcase
    ```
3. Build:
    ```sh
    npx nx run-many -t build -p design-system-tokens,design-system-icons,design-system,design-system-navigation,design-system-forms,design-system-overlays,design-system-layout,design-system-data,design-system-disclosure,design-system-pickers,showcase --skip-nx-cache
    ```
4. Verify the component at `sm` 16px, `md` 24px, and `lg` 32px, including keyboard and accessible states.
5. Verify the component with every token library in `DS_THEMES` via `DsDesignSystemService.setTheme()`, the showcase token library switcher, or `provideDesignSystem({ theme })`.
6. Verify it with modified token values and with reduced motion where relevant.
7. Update docs with the doc-manager workflow: update the owning package's `docs/` document and `docs/index.md`, and the root `docs/index.md` when a package is added.
   Shared component conventions live in `libs/design-system/ui/docs/design-system-components.md`.
8. Add tests appropriate to the component complexity; the workspace currently has no configured test targets.

Use `references/component-checklist.md` as the final completion checklist.
