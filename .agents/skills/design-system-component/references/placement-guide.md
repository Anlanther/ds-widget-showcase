# Placement Guide

## Decision order

1. App-specific composition or business behavior: keep it in an app or feature library.
2. Token values or icon definitions: place them in `libs/design-system/tokens` (theme values in `themes/<token-library>.json`, shared dimensions in `density.json`) or `libs/design-system/icons`.
3. Reusable Angular component: place it in the matching domain library under `libs/design-system/<domain>`.
   If no domain matches, create a new Angular library for the family.

## Component libraries

| Location                          | Package                       | Use for                                                                                                        |
| --------------------------------- | ----------------------------- | -------------------------------------------------------------------------------------------------------------- |
| `libs/design-system/ui`           | `@design-system/ui`           | Core provider, service, density directive, and foundational primitives that other packages and apps depend on. |
| `libs/design-system/navigation`   | `@design-system/navigation`   | Lists, navigation lists, tabs, tab bars, and steppers.                                                         |
| `libs/design-system/forms`        | `@design-system/forms`        | Form controls and components implementing `ControlValueAccessor`.                                              |
| `libs/design-system/overlays`     | `@design-system/overlays`     | Dialogs, menus, popovers, tooltips, snackbars, panels, and overlay infrastructure.                             |
| `libs/design-system/layout`       | `@design-system/layout`       | Pure layout primitives.                                                                                        |
| `libs/design-system/data`         | `@design-system/data`         | Sort headers, tables, cell template directives, and paginators.                                                |
| `libs/design-system/disclosure`   | `@design-system/disclosure`   | Accordions and expansion panels.                                                                               |
| `libs/design-system/pickers`      | `@design-system/pickers`      | Date and time pickers.                                                                                         |
| `libs/design-system/<new-domain>` | `@design-system/<new-domain>` | A new reusable component family with its own ownership, build, and release boundary.                           |

Prefer one library per component family over secondary entry points.
Keep library dependencies acyclic:

```text
@design-system/ui
   ^        ^          ^          ^
   |        |          |          |
navigation data  disclosure   overlays
                                     ^        ^
                                     |        |
                                   forms   pickers

forms and pickers also depend on @design-system/ui.
```

Domain packages import shared primitives from `@design-system/ui`.
Form and picker packages may import overlay infrastructure from `@design-system/overlays`.
`@design-system/layout` depends only on `@design-system/tokens`.
Never relative-import or deep-import source files from another package.
Nx node boundaries and `ng-packagr` report circular library dependencies during build.

## Create a new component library when

- A component family needs independent ownership or concurrent team contribution.
- A family needs its own build, public API, release entry, and test isolation.
- A family needs a heavy optional dependency or a distinct peer dependency.
- It is consumed by non-Angular packages or another repository.
- Nx tag boundaries are required between component groups.

When creating a library:

1. Create `libs/design-system/<domain>` with `project.json`, `package.json`, `ng-package.json`, `tsconfig.json`, `tsconfig.lib.json`, `tsconfig.lib.prod.json`, `src/index.ts`, `README.md`, and `docs/index.md`.
2. Use the package name `@design-system/<domain>` and angular prefix `ds`.
3. Add a path alias for `@design-system/<domain>` in `tsconfig.base.json`.
4. Add `scope:design-system` and `type:ui` tags and keep `@nx/enforce-module-boundaries` constraints valid in `eslint.config.mjs`.
5. Add the project to the fixed `design-system` release group in `nx.json`, including `nx-release-publish` and release manifest configuration in `project.json`.
6. Add the project to the root package and CI lint and build project lists in `.github/workflows/ci.yml` and the docs commands.
7. Update the owning package docs and root docs through the doc-manager workflow.
8. Update consumer imports, including `apps/showcase`.
9. Add a `README.md` through the readme-manager workflow and a `docs/index.md`.

Use `libs/design-system/layout/` as a reference package.
Storybook picks up `*.stories.ts` files from every package under `libs/design-system` through the glob in `libs/design-system/ui/.storybook/main.ts`.

## Keep out of the design system

- App-specific workflows, API models, store state, and routing.
- Business-specific presets or confirmation flows.
- Components that cannot be reused outside one product area.

Expose slots, primitives, and events so apps can build those compositions without forking the design system.
