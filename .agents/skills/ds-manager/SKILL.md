---
name: ds-manager
description: Creates, moves, and refactors reusable components in the design system libraries under libs/design-system. Always reads docs/design-system.md first for the package map and dependency direction. Covers library placement, API design, density and token requirements, responsive and touch behavior, new library scaffolding, Storybook stories, and validation. Use when adding, changing, moving, or removing a design system component or component library.
---

# Design System Manager

This skill owns reusable components and component libraries under `libs/design-system`.
Components must be configurable, density-aware, token-driven, responsive, touch friendly, accessible, and correct with every token library in both light and dark color schemes.
Read `AGENTS.md`, `docs/design-system.md`, `.github/instructions/angular-instructions.md`, and `.github/instructions/mobile-instructions.md` first; read `.github/instructions/nx-instructions.md` when touching Nx project configuration and `.github/instructions/test-ids-instructions.md` when adding test attributes or `testId` inputs.
Before proposing placement or writing files, quote the relevant rows and dependency rules from `docs/design-system.md`; never infer package layout or dependency direction from memory.
Read the design-system ADRs listed under `## ADR` in `docs/index.md` (0002-0006) before changing package boundaries, dependency direction, tokens, or release configuration.
Docs and indexes belong to `doc-manager`, package READMEs to `readme-manager`, showcase workbench widgets and their Module Federation remotes to `widget-manager`, shared widget components used by multiple widgets to `widget-kit-manager`, and the `@design-system/styles` Sass layer and styling migrations to `styling-manager`.
Component SCSS uses `@use "index" as ds;` with the shared mixins and functions from `@design-system/styles` instead of repeating focus, tone, surface, typography, transition, or reset recipes.
Paths are relative to the project root unless they point under `references/`.
All date and time logic follows `.github/instructions/dates-instructions.md`; shared template date formatting belongs to `@design-system/pipes`.

## 1. Decide placement

- Keep app-specific workflows, data fetching, routing, business copy, and feature composition in an app or feature library.
- Put components used by multiple widgets that carry domain models, API calls, or workbench-adjacent behavior in `libs/widget-kit/<domain>` through `widget-kit-manager`, not in a design system package.
- Put token values in `libs/design-system/tokens` (`themes/<token-library>.json` and `density.json`) and built-in icon definitions in `libs/design-system/icons/src/lib/categories/`, not in an Angular component package.
- Place each built-in icon in the matching functional category file under `libs/design-system/icons/src/lib/categories/`: `navigation`, `actions`, `status`, `data`, `collaboration`, or `general`.
- Keep `DS_ICON_CATEGORIES` and `DS_DEFAULT_ICONS` composed in `libs/design-system/icons/src/lib/icons.ts`, and do not rename existing built-in icon keys.
- Register app- or domain-specific icons through `provideDesignSystem({ icons })` or `DsDesignSystemService.registerIcons`; `DS_ICON_CATEGORIES` describes the built-in set only.
- Put reusable Angular components in the matching Angular domain library under `libs/design-system/<domain>`, published as `@design-system/<domain>`:
    - `@design-system/ui` (`libs/design-system/ui`) for the provider, service, density directive, and foundational primitives `ds-icon`, `ds-icon-button`, `ds-spinner`, `ds-button`, `ds-badge`, `ds-avatar`, `ds-card`, `ds-header`, `ds-icon-tile`, `ds-empty-state`, `ds-banner`, `ds-page-header`, `ds-progress`, `ds-ripple`, `ds-message-bubble`, and `ds-typing-indicator`.
    - `@design-system/navigation` (`libs/design-system/navigation`) for lists, navigation lists, tabs, tab bars, and steppers.
    - `@design-system/forms` (`libs/design-system/forms`) for form controls, `ControlValueAccessor` components, and `ds-composer`.
    - `@design-system/overlays` (`libs/design-system/overlays`) for dialogs, bottom sheets, menus, snackbars, tooltips, and shared overlay infrastructure.
    - `@design-system/layout` (`libs/design-system/layout`) for pure layout primitives `ds-stack`, `ds-inline`, `ds-divider`, `ds-toolbar`, `ds-grid-list`, `ds-grid-tile`, and `ds-sidenav`.
    - `@design-system/styles` (`libs/design-system/styles`) for framework-agnostic Sass mixins, functions, breakpoints, and base styles; it is not an Angular component library and is owned by `styling-manager`.
    - `@design-system/data` (`libs/design-system/data`) for sort headers, tables, cell template directives, and paginators.
    - `@design-system/disclosure` (`libs/design-system/disclosure`) for accordions and expansion panels.
    - `@design-system/pickers` (`libs/design-system/pickers`) for date and time pickers.
    - `@design-system/pipes` (`libs/design-system/pipes`) for shared standalone pipes, including `dsDate` date formatting backed by `@date-service/date-service`.
    - `@design-system/tree` (`libs/design-system/tree`) for the draggable tree with CRUD editing and node start and end slot directives.
- Nx project names match `design-system-<domain>`, except the `@design-system/ui` package whose Nx project is `design-system`.
- The default token library is `indigo-slate`; `ember-clay` and `teal-pine` are also available.
  Treat `DS_THEMES` and `DS_THEME_IDS` as the source of truth instead of hardcoding the list.
- Do not add secondary entry points to an existing component library.
  Create a new Angular library under `libs/design-system/<domain>` for a new component family.
- Chat-specific composites such as the message list, message actions, markdown rendering, conversation list, and attachment list belong in `@widget-kit/chat`, not in design-system packages; the design system only owns generic primitives such as `ds-message-bubble`, `ds-typing-indicator`, `ds-composer`, `ds-chip`, `ds-avatar`, `ds-banner`, and `ds-expansion-panel`.
- Do not add showcase workbench widgets to the design system.
  Widgets live under `apps/widgets/<domain>/<widget-group>/<widget-name>` as Module Federation remotes and belong to `widget-manager`.
- Do not create one Nx library per component unless that single component has a distinct owner, release cadence, or heavy optional dependency.
  Group components that share ownership, dependencies, and release cadence in one domain package.
- Keep dependencies acyclic: `@design-system/ui` depends on `@design-system/tokens` and `@design-system/icons`; navigation, data, disclosure, overlays, and tree depend on `@design-system/ui`; forms and pickers may also depend on `@design-system/overlays`; tree also depends on `@design-system/forms` for its inline rename input; `@design-system/layout` depends only on `@design-system/tokens`.
  Angular packages consume `@design-system/styles` through `lib.styleIncludePaths` in `ng-package.json`, and apps and widgets consume it through `stylePreprocessorOptions.includePaths` in `rspack.config.ts`.
  `@design-system/styles` is framework-agnostic, has no JavaScript runtime entry point, and is not added to `createSharedConfig()`.
  Never deep-import another package's source files.
- Read `references/placement-guide.md` for the full package table, dependency rules, and new-library steps.
- When choosing, documenting, or reviewing navigation and mode controls, apply the control-selection rule in `docs/design-system.md`: `ds-tabs` for navigable peer sections or page destinations, `ds-button-toggle-group` for mutually exclusive local modes inside a widget or toolbar, `ds-button` for commands and actions, and filter controls for narrowing data; update the owning component docs and Storybook stories when an API such as `testId` or `allowDeselect` changes.

## 2. Requirements for every component

### Highly configurable

- Design the public API before writing files.
- Prefer composition, content projection, slots, and compound child components over long lists of configuration inputs.
- Use signal `input()`, `output()`, and `model()` APIs; expose two-way state with `model()` and actions with `output()`.
- Support relevant states such as variant, size, disabled, loading, readonly, invalid, selected, and accessible labelling.
- Reuse existing primitives and tokens rather than duplicating behavior.
- Expose reusable primitives and extension points so apps can compose their own flows without forking a component.
- Use categorical accent tokens for identity colors, never semantic status tones; accent inputs accept open palette keys as strings and fall back to neutral for missing, unknown, or unsafe keys, while an explicit unset value renders no accent.

### Three root sizes

Every app configures its component size at the top level, and every component must support all three sizes:

- `sm` = 16px
- `md` = 24px
- `lg` = 32px

- Configure the root density with `provideDesignSystem({ density: 'sm' | 'md' | 'lg' })`.
- Support optional subtree scoping with the `[dsDensity]` directive and per-component `size` overrides typed as `DsSize` from `@design-system/tokens`.
- A component must inherit the surrounding density by default and scale its spacing, typography, icons, and dimensions from density tokens.
- Components with an explicit `size` input bind `[attr.data-ds-density]="size() ?? null"` on the host so an unset value removes the attribute and inherits the surrounding density.
- Storybook story default args leave `size` unset and the story `size` control offers `inherit` mapped to `undefined`, so the global Storybook size toolbar setting applies unless a dedicated size story sets an explicit size.
- Use density CSS custom properties such as `--ds-control-height`, `--ds-space-*`, `--ds-font-size-*`, `--ds-icon-size-*`, `--ds-card-padding`, and `--ds-tab-bar-height` instead of hardcoded dimensions that break when the root size changes.
- Use `@design-system/styles` mixins and functions for focus rings, surfaces, tones, typography, transitions, reduced motion, breakpoints, density-relative sizes, and button or interactive row resets instead of repeating declarations.
- Verify every component at all three sizes before considering it complete.

### Mobile and touch

- Use `--ds-touch-target-min` and `ds.touch-target`, `ds.touch-target-square`, or `ds.touch-hit-area` so interactive controls have at least a 44px hit area on coarse pointers.
- Apply `ds.form-text-size` to text-entry controls so inputs and native selects render at least `--ds-form-font-size-min` (16px) on coarse pointers and below `sm`.
- Use `ds.pointer-coarse` and `ds.hover-capable` instead of raw pointer or hover media queries, and keep active and focus states outside hover-only blocks.
- Use `ds.breakpoint-down` and `ds.breakpoint-up` in SCSS, and `DS_BREAKPOINTS`, `dsBreakpointDownQuery`, `dsBreakpointUpQuery`, and `DsMediaQueryService` in TypeScript instead of reading viewport dimensions directly.
- Keep overlay panels viewport-capped and scrollable, clamp menus inside the viewport, and present dialogs as bottom sheets below `sm`.
- Support resizable and maximizable `ds-dialog` above `sm` with pointer capture, keyboard-operable `role="separator"` handles, accessible min, max, and current values, viewport clamping, safe-area maximize, and a `fill` layout for embedded widgets; hide resize and maximize controls, ignore explicit dimensions, and keep body scrolling below `sm`.
- Use `100dvh` with an `@supports` fallback and the safe-area helpers for full-height or bottom-anchored surfaces.
- Provide pointer-based drag or explicit move controls for touch when desktop behavior uses HTML5 drag-and-drop, and avoid hover-only actions.
- Ensure essential controls remain reachable and layouts do not overflow horizontally at narrow widths; wrap or stack toolbars and action rows instead of hiding controls.
- Add Storybook coverage at mobile width and verify interactive components with coarse-pointer emulation; follow `references/component-checklist.md`.

### Date and time

- Use `DateService` from `@date-service/date-service` for all date and time parsing, arithmetic, comparison, timestamps, and formatting in design system components; never use native Date APIs, `Intl.DateTimeFormat`, or direct Luxon.
- Use `dsDate` from `@design-system/pipes` for template date formatting; Angular `DatePipe` is allowed only in component templates, never in TypeScript logic.
- `@design-system/pickers` and `@design-system/pipes` depend on `@date-service/date-service`; declare the dependency and `allowedNonPeerDependencies` entry when a new package uses date behavior.
- Follow `.github/instructions/dates-instructions.md` for the full date handling rules.

### Tokens may change

Each named token library defines light and dark palettes, and libraries may change colors, spacing, fonts, radii, shadows, motion, and z-index values at any time.

- Never branch on or hardcode current token values and never assume a single palette, font, radius, or shadow.
- Consume semantic `--ds-*` CSS custom properties from `@design-system/tokens` for all visual styling.
- Never hardcode hex colors, rgb colors, font families, radii, shadows, or design spacing in component SCSS or TypeScript.
- When a new shared theme value is required, add the same key to every file in `libs/design-system/tokens/themes/`, including matching `dark` override keys, and run `npx nx run design-system-tokens:generate`.
- Treat `accents` as an open-ended palette group: resolve categorical `accentTone` keys to `var(--ds-accent-color-<key>)` with a neutral fallback instead of hardcoding a finite list, and keep keys generic so token libraries stay product-agnostic; runtime overrides may replace or add keys.
- Use `--ds-accent-width` for accent lines and similar indicators instead of per-component widths, and keep accent keys out of progress or slider tracks.
- When a new shared dimension is required, add it to `libs/design-system/tokens/density.json` and run `npx nx run design-system-tokens:generate`.
- Do not edit the generated `libs/design-system/tokens` artifacts by hand: `src/lib/generated/themes/`, `tokens.css`, `base.css`, and `themes/*.css`.
- Verify every token library in both light and dark color schemes through `provideDesignSystem({ theme, colorScheme })`, the showcase switches, or `DsDesignSystemService.setTheme()` and `setColorScheme()`.
- Verify runtime overrides through `provideDesignSystem({ tokens, densityScales })` or `DsDesignSystemService.setThemeTokens()` and `setDensityScale()`, including replacing an accent key and adding a custom accent key.
- Verify accent components with multiple configured accent keys, the neutral fallback, and the no-accent default across token libraries, light and dark schemes, and all densities.
  `setTheme()` clears runtime token and density overrides, so re-apply overrides after switching themes when verifying them.

## 3. Conventions and construction

- Follow `.github/instructions/angular-instructions.md` for Angular conventions: omit `standalone: true`, do not set `changeDetection` explicitly because `OnPush` is the default in Angular v22+, use signals and `computed()`, use `inject()`, put host bindings in the `host` object, use native control flow, and use `class`/`style` bindings instead of `ngClass`/`ngStyle`.
- Use the `ds-` selector prefix, `Ds` class prefix, and kebab-case file names.
- Place components in a component family folder under the package's `src/lib/` (for `@design-system/ui`, under `src/lib/components/`).
- Split a component that exceeds 500 lines or combines several responsibilities into focused subcomponents, keeping orchestration and the public API in the parent component.
  Place each subcomponent in its own folder under `<component-family>/components/<subcomponent-name>/`, for example `src/lib/datepicker/components/datepicker-panel/datepicker-panel.ts`, with colocated `.html` and `.scss` files.
  Keep subcomponents internal unless they are intentionally exported, move pure logic into the component family's `utils/` folder grouped by concept into focused `*.utils.ts` files, and keep shared types in sibling `<component>.types.ts` files.
- Put every file that holds utility functions in a `utils/` folder, never beside the component; group unrelated helpers into separate files by category or concept instead of one catch-all utils file.
- Put significant constants in the component family's `constants/` folder, each concern in its own `*.constants.ts` file; keep constants out of component and `utils/` files.
- Split templates and styles into `.html` and `.scss` files with `templateUrl` and `styleUrl` relative to the component TS file; template-free primitives such as `ds-ripple` may omit them.
- Export the component from `libs/design-system/<domain>/src/index.ts`.
- Form controls in `@design-system/forms` implement `ControlValueAccessor` and handle disabled, readonly, required, invalid, and touched states.
- Overlay components use the shared overlay infrastructure in `libs/design-system/overlays/src/lib/overlay/` for portal mounting, positioning, dismissal, focus handling, and scroll locking instead of component-local positioning.
- Keep accessibility first: semantic HTML, accessible names, keyboard behavior, focus management, ARIA state, reduced motion, and correct contrast.
- Add or update a colocated `<component>.stories.ts` file covering key states and variants, including resizable, maximized, and fill dialog layouts where relevant.
  Set `parameters.docs.description.component` with a short description followed by the `### When to use`, `### When not to use`, `### How to use`, and `### Related` headings; `npm run storybook:docs:check` enforces these headings.
  Storybook discovers stories under `libs/design-system/**` through `libs/design-system/ui/.storybook/main.ts`, registers `@storybook/addon-docs`, enables global autodocs, and exposes theme, color scheme, and size toolbar globals through `libs/design-system/ui/.storybook/design-system-globals.ts`.
  Story default args leave `size` unset and story `size` controls include `inherit` mapped to `undefined`, so the global toolbar controls theme, light and dark color scheme, and size; explicit `size` args belong only on dedicated size stories.
  If a new library lives outside `libs/design-system`, update the Storybook stories glob and the include patterns in `libs/design-system/ui/.storybook/tsconfig.json`; follow [storybook.md](../../../docs/storybook.md) for docs addon, autodocs, Actions, and widget story rules.
- For a new component library, mirror `libs/design-system/layout/` and follow `references/placement-guide.md`.
  Required files include `project.json` with release manifest configuration and an `nx-release-publish` target, `package.json`, `ng-package.json` with `allowedNonPeerDependencies` for every `@design-system/*` dependency, `tsconfig.json`, `tsconfig.lib.json`, `tsconfig.lib.prod.json`, `src/index.ts`, `README.md`, `docs/index.md`, and the package component doc.
  Also add a `tsconfig.base.json` path alias, tags `scope:design-system` and `type:ui`, the project in the fixed `design-system` release group in `nx.json`, the package to `createSharedConfig()` in `tools/module-federation/shared.ts` so the showcase host and widget remotes share one singleton instance, and the project in the workspace doc project lists. `.github/workflows/ci.yml` runs `npx nx run-many -t lint` and `-t build` over every project without a `-p` list, so it needs no edit.

## 4. Validate

1. Regenerate and check tokens when changed:
    ```sh
    npx nx run design-system-tokens:generate
    npx nx run design-system-tokens:check-generated
    ```
2. Lint and build every project in the workspace, as CI does:
    ```sh
    npm run lint:styles
    npx nx run-many -t lint
    npx nx run-many -t build --skip-nx-cache
    ```
    `run-many` targets all projects when `-p` is omitted, so new packages need no edits here or in `.github/workflows/ci.yml`.
    For icon changes, also run `npx nx build design-system-icons` and confirm every built-in icon appears in exactly one `DS_ICON_CATEGORIES` entry.
3. Run `npx nx run design-system:storybook` and verify the story canvas, generated Docs page, controls, Actions, and a clean console, or serve showcase with the widget remotes that use the component:
   When a change affects showcase or widget visuals, run `npm run test:visual` and update snapshots only for reviewed intentional differences with `npm run test:visual:update`.

    ```sh
    npx nx run-many -t serve -p showcase widgets-<widget-name>
    ```

    Showcase loads widget remotes at runtime through `apps/showcase/public/module-federation.manifest.json` with the shared singleton runtime from `tools/module-federation/shared.ts`; serving showcase alone renders the host shell but widget slots report remote load errors.
    Verify:
    - the story canvas and Docs page follow the global Storybook theme, light and dark color scheme, and size toolbar controls, and the component still behaves correctly with `size` unset
    - the Docs page description renders the What, When to use, When not to use, How to use, and Related sections
    - the component renders and behaves correctly at `sm` 16px, `md` 24px, and `lg` 32px
    - every token library in `DS_THEMES` and both light and dark color schemes render correctly, including inside remote widgets
    - token and density overrides work through `provideDesignSystem({ tokens, densityScales })` or the `DsDesignSystemService` setters
    - reduced motion and keyboard and accessibility states are intact
    - the component works at phone portrait and landscape viewports with coarse-pointer emulation, keeps 44px touch targets and 16px text-entry text, stays inside the viewport, and has no horizontal overflow

4. Update docs with the `doc-manager` skill: update the owning package component doc and its `docs/index.md`, update package tables and project lists when a package is added or moved, and update the root `docs/index.md`.
   Shared component conventions live in `libs/design-system/ui/docs/design-system-components.md`.
5. Update the package `README.md` with the `readme-manager` skill when a package is added or its usage changes.
6. Add tests appropriate to the component complexity; add a test target when the package has none.

Use `references/component-checklist.md` as the final completion checklist.
Run `showcase-rubric` before the final report and include its design-system, documentation and Storybook scores and any core requests.

## 5. Report

- The chosen package and placement rationale.
- Files added, moved, or changed, including exports, stories, and docs.
- The public API and the density, token, responsive, touch, and state behavior implemented.
- Validation commands run and any visual or interactive checks not run.
