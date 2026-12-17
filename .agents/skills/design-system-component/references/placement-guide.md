# Placement Guide

## Decision order

1. App-specific composition or business behavior: keep it in an app or feature library.
2. Token values or icon definitions: place them in `libs/design-system/tokens` or `libs/design-system/icons`.
3. Reusable Angular component: place it in the narrowest matching entry point under `libs/design-system/ui`.

## Entry points

| Location                             | Package                          | Use for                                                                                          |
| ------------------------------------ | -------------------------------- | ------------------------------------------------------------------------------------------------ |
| `libs/design-system/ui/src`          | `@design-system/ui`              | Core provider, service, density directive, and simple primitives that do not fit another domain. |
| `libs/design-system/ui/forms`        | `@design-system/ui/forms`        | Form controls and components implementing `ControlValueAccessor`.                                |
| `libs/design-system/ui/overlays`     | `@design-system/ui/overlays`     | Dialogs, menus, popovers, tooltips, and overlay infrastructure.                                  |
| `libs/design-system/ui/layout`       | `@design-system/ui/layout`       | Pure layout primitives.                                                                          |
| `libs/design-system/ui/<new-domain>` | `@design-system/ui/<new-domain>` | New reusable component families such as `disclosure` or `pickers`.                               |

Prefer a secondary entry point over a new Nx library until a real boundary exists.
Keep secondary entry point dependencies acyclic:

```text
primary ui
   ^        ^          ^
   |        |          |
overlays  disclosure  forms
   ^
   |
pickers / composed entries -> primary ui and relevant lower entries
```

Secondary entry points import primary symbols from `@design-system/ui`.
Never relative-import source files from another entry point.
ng-packagr reports circular entry point dependencies during build.

## Extract a separate Nx library when

- A family needs a heavy optional dependency or a distinct peer dependency.
- It has a different owner or release cadence.
- It is consumed by non-Angular packages or another repository.
- It needs its own build, public API, and test isolation.
- Nx tag boundaries are required between component groups.

When extracting:

1. Move source into `libs/design-system/<domain>` with its own project and package files.
2. Use a package name such as `@design-system/<domain>` and add path aliases.
3. Add `scope:design-system` and a type tag, then update constraints in `eslint.config.mjs`.
4. Add the project to the fixed `design-system` release group in `nx.json`.
5. Update docs, build/publish configuration, and consumer imports.

## Add a secondary entry point

Create:

```text
libs/design-system/ui/<entry-point>/ng-package.json
libs/design-system/ui/<entry-point>/public-api.ts
libs/design-system/ui/<entry-point>/<component>/...
```

Use `libs/design-system/ui/layout/ng-package.json` as a reference.
Then update:

- `tsconfig.base.json` with `@design-system/ui/<entry-point>`.
- `libs/design-system/ui/tsconfig.lib.json` include and exclusion patterns.
- Relevant docs and `docs/index.md` through the doc-manager workflow.

## Keep out of the design system

- App-specific workflows, API models, store state, and routing.
- Business-specific presets or confirmation flows.
- Components that cannot be reused outside one product area.

Expose slots, primitives, and events so apps can build those compositions without forking the design system.
