# Placement Guide

## Decision order

1. App-specific composition or business behavior: keep it in an app or feature library.
   Showcase workbench widgets live in `apps/widgets/<domain>/<widget-group>/<widget-name>` as Module Federation remotes and belong to `widget-manager`.
   Components used identically by multiple widgets that carry widget-domain, API, or workbench-adjacent behavior live in `libs/widget-kit/<domain>` as `@widget-kit/<domain>` packages and belong to `widget-kit-manager`; never import one widget from another.
2. Host-owned widget presentation chrome and content layout: place it in `libs/widget-frame` (`@widget-frame/widget-frame`).
3. Shared domain models and API access: place them in `libs/<domain>-service`.
4. Token values or built-in icon definitions: place token values in `libs/design-system/tokens` (theme values in `themes/<token-library>.json`, shared dimensions in `density.json`) and built-in icons in the matching category file under `libs/design-system/icons/src/lib/categories/`.
5. Reusable generic Angular component: place it in the matching domain library under `libs/design-system/<domain>`.
   If no domain matches, create a new Angular library for the family.

Read [shared-widget-components.md](../../../../docs/shared-widget-components.md) for shared widget component placement, package layout, API-backed patterns, and promotion.

## Component libraries

| Location                          | Package                       | Nx project                 | Use for                                                                                                                                                                                                                                                                          |
| --------------------------------- | ----------------------------- | -------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `libs/design-system/ui`           | `@design-system/ui`           | `design-system`            | Core provider, service, density directive, and foundational primitives `ds-icon`, `ds-icon-button`, `ds-spinner`, `ds-button`, `ds-badge`, `ds-avatar`, `ds-card`, `ds-header`, `ds-icon-tile`, `ds-empty-state`, `ds-banner`, `ds-page-header`, `ds-progress`, and `ds-ripple`. |
| `libs/design-system/navigation`   | `@design-system/navigation`   | `design-system-navigation` | Lists, navigation lists with collapsed mode, tabs, tab bars, and steppers.                                                                                                                                                                                                       |
| `libs/design-system/forms`        | `@design-system/forms`        | `design-system-forms`      | Form controls and components implementing `ControlValueAccessor`.                                                                                                                                                                                                                |
| `libs/design-system/overlays`     | `@design-system/overlays`     | `design-system-overlays`   | Dialogs, menus, bottom sheets, snackbars, tooltips, and shared overlay infrastructure.                                                                                                                                                                                           |
| `libs/design-system/layout`       | `@design-system/layout`       | `design-system-layout`     | Pure layout primitives `ds-stack`, `ds-inline`, `ds-divider`, `ds-toolbar`, `ds-grid-list` with numeric gutters, `ds-grid-tile`, and `ds-sidenav`.                                                                                                                               |
| `libs/design-system/styles`       | `@design-system/styles`       | `design-system-styles`     | Framework-agnostic Sass mixins, functions, breakpoints, and base styles; owned by `styling-manager`, not an Angular component library.                                                                                                                                           |
| `libs/design-system/data`         | `@design-system/data`         | `design-system-data`       | Sort headers, tables, cell template directives, and paginators.                                                                                                                                                                                                                  |
| `libs/design-system/disclosure`   | `@design-system/disclosure`   | `design-system-disclosure` | Accordions and expansion panels.                                                                                                                                                                                                                                                 |
| `libs/design-system/pickers`      | `@design-system/pickers`      | `design-system-pickers`    | Date and time pickers.                                                                                                                                                                                                                                                           |
| `libs/design-system/pipes`        | `@design-system/pipes`        | `design-system-pipes`      | Shared standalone pipes including `dsDate` date formatting backed by `@date-service/date-service`.                                                                                                                                                                               |
| `libs/design-system/tree`         | `@design-system/tree`         | `design-system-tree`       | Draggable tree with CRUD editing and configurable node start and end slot templates.                                                                                                                                                                                             |
| `libs/design-system/<new-domain>` | `@design-system/<new-domain>` | `design-system-<domain>`   | A new reusable component family with its own ownership, build, and release boundary.                                                                                                                                                                                             |

Prefer one library per component family over secondary entry points.
Keep library dependencies acyclic:

- `@design-system/tokens` and `@design-system/icons` are framework-agnostic and depend only on themselves.
- `@design-system/ui` depends on `@design-system/tokens` and `@design-system/icons`.
- `@design-system/navigation`, `@design-system/data`, `@design-system/disclosure`, `@design-system/overlays`, and `@design-system/tree` depend on `@design-system/tokens` and `@design-system/ui`.
- `@design-system/tree` also depends on `@design-system/forms` for its inline rename input.
- `@design-system/forms` and `@design-system/pickers` depend on `@design-system/tokens`, `@design-system/ui`, and `@design-system/overlays`.
- `@design-system/pickers` also depends on `@date-service/date-service`.
- `@design-system/pipes` depends only on `@date-service/date-service` and Angular core/common.
- `@design-system/layout` depends only on `@design-system/tokens`.
- Angular packages consume `@design-system/styles` through Sass include paths, not TypeScript imports. Set `lib.styleIncludePaths` in `ng-package.json` and `stylePreprocessorOptions.includePaths` in app and widget Rspack configs.
- `@design-system/styles` is framework-agnostic, has no JavaScript entry point, and is not added to `createSharedConfig()`.

Never relative-import or deep-import source files from another package.
Nx module boundaries and `ng-packagr` report circular library dependencies during build.

## Create a new component library when

- A component family needs independent ownership or concurrent team contribution.
- A family needs its own build, public API, release entry, and test isolation.
- A family needs a heavy optional dependency or a distinct peer dependency.
- It is consumed by non-Angular packages or another repository.
- Nx tag boundaries are required between component groups.

## New library steps

Mirror `libs/design-system/layout/` as the reference package.

1. Create `libs/design-system/<domain>` with `project.json`, `package.json`, `ng-package.json`, `tsconfig.json`, `tsconfig.lib.json`, `tsconfig.lib.prod.json`, `src/index.ts`, `README.md`, `docs/index.md`, and `docs/design-system-components-<domain>.md`.
2. Set the package name to `@design-system/<domain>`, the Nx project name to `design-system-<domain>`, and the Angular prefix to `ds`.
3. Add `allowedNonPeerDependencies` entries in `ng-package.json` for every `@design-system/*` dependency and mirror those dependencies in `package.json`, including Angular and third-party peer dependencies.
4. Add a path alias for `@design-system/<domain>` in `tsconfig.base.json`.
5. Add `scope:design-system` and `type:ui` tags, keep `@nx/enforce-module-boundaries` constraints valid in `eslint.config.mjs` with `type:styles` allowed where needed, add `lib.styleIncludePaths` for `../styles/scss` in `ng-package.json`, use `@use "index" as ds;` from `@design-system/styles` in component SCSS, add `nx-release-publish`, and add release manifest configuration in `project.json`.
6. Add the project to the fixed `design-system` release group in `nx.json`.
7. Add the package to `createSharedConfig()` in `tools/module-federation/shared.ts` so the showcase host and widget remotes share one singleton instance.
8. Add the project to the project lists in workspace docs such as `docs/design-system-development.md`, `docs/workspace.md`, and `docs/local-registry.md`. No `.github/workflows/ci.yml` edit is needed because CI runs `npx nx run-many -t lint` and `-t build` over all projects.
9. Add the package to the package tables in `libs/design-system/ui/docs/design-system-components.md` and update the owning package docs and root `docs/index.md` through the `doc-manager` workflow.
10. Add `README.md` through the `readme-manager` workflow.
11. Update consumer imports, including `apps/showcase`, and add a colocated `*.stories.ts` file for each new component.

Storybook picks up `*.stories.ts` files from every package under `libs/design-system`, `libs/widget-kit`, `libs/widget-frame`, and widget `storybook/` folders through the globs in `libs/design-system/ui/.storybook/main.ts` and the includes in `libs/design-system/ui/.storybook/tsconfig.json`; see [storybook.md](../../../../docs/storybook.md).

## Keep out of the design system

- App-specific workflows, API models, store state, and routing.
- Components shared by multiple widgets with domain models, API calls, or workbench-adjacent behavior; place them in `libs/widget-kit/<domain>` through `widget-kit-manager`.
- Host-owned widget presentation chrome or widget content layout; use `libs/widget-frame` through `widget-manager`.
- Business-specific presets or confirmation flows.
- Components that cannot be reused outside one product area.
- Showcase workbench widgets and remote-only composition; put them in `apps/widgets` and use `widget-manager`.

Expose slots, primitives, and events so apps can build those compositions without forking the design system.
