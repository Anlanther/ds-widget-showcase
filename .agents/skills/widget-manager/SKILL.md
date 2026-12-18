---
name: widget-manager
description: Creates, moves, and edits showcase workbench widgets, each packaged as its own Angular library under libs/widgets. Covers the per-widget library layout with models and constants, token-driven styling across token libraries and densities, workbench registration, validation, and widget-specific conventions. Use when creating, editing, moving, or refactoring a widget in libs/widgets or apps/showcase/src/app/features/workbench.
---

# Widget Manager

This skill owns showcase workbench widgets and their libraries under `libs/widgets`.
Each widget lives in its own Nx library so it builds, lints, and is consumed independently.

Read `AGENTS.md` and `.github/instructions/angular-instructions.md` first; read `.github/instructions/nx-instructions.md` when touching Nx library configuration.
Reusable design system primitives belong to `design-system-component`, docs and indexes to `doc-manager`, and package READMEs to `readme-manager`.
Every path is relative to the project root.

## Index

Read only the files a step needs.

| File                                            | Read when                                                                     |
| ----------------------------------------------- | ----------------------------------------------------------------------------- |
| `references/component-and-token-conventions.md` | Writing or reviewing widget component code, SCSS, or token/theme usage.       |
| `references/workbench-registration.md`          | Wiring a widget into the showcase workbench.                                  |
| `references/widget-specifics.md`                | Starting any widget task; check for existing per-widget notes before editing. |

## 1. Identify the widget

1. Check `references/widget-specifics.md` for notes about the target widget or feature.
2. If the widget already exists, work in `libs/widgets/<widget-name>` and keep its library API stable.
3. If it is new, create the library in Step 2 and record notable behavior in `references/widget-specifics.md`.

## 2. Create the widget library

Run the local Nx generator instead of hand-scaffolding the library:

```sh
npx nx g @workspace/widget-plugin:widget-library <widget-name>
```

- Pass a kebab-case name such as `notes` or `notes-widget`; the generator appends `-widget` when missing.
- The generator creates `libs/widgets/<widget-name>` with `project.json`, `package.json`, `ng-package.json`, tsconfigs, `README.md`, `docs/index.md`, `src/index.ts`, and `src/lib/` `components/`, `models/`, and `constants/` files.
- It also adds the `@widgets/<widget-name>` alias to `tsconfig.base.json` and the `widgets-<widget-name>` project to the lint and build lists in `.github/workflows/ci.yml`.
- Edit `package.json` and `ng-package.json` when the widget imports design system packages beyond `@design-system/ui`.
- Read `tools/widget-plugin/docs/widget-library.md` when changing the generator itself.

Every widget keeps this structure under `src/lib/`:

```text
components/<widget-name>.{ts,html,scss}
models/<thing>.model.ts
constants/<thing>.constants.ts
```

- Put widget-local child components in `components/`.
- Put domain interfaces, types, and type guards in `models/`, one file per concept.
- Put presets, options, defaults, messages, and key lists in `constants/`, one file per concern.
- Import models with `../models/...` and constants with `../constants/...`.
- Keep component files free of inline interfaces and large static data.
- Export the component, models, and constants from `src/index.ts`; never reach into another library's `src/lib` files.

## 3. Implement the widget

Open `references/component-and-token-conventions.md` for shared header inputs, primitives, accessibility, and token/theme requirements.

## 4. Register in the workbench

Open `references/workbench-registration.md` when adding or changing a widget's showcase entry.
Import the widget from `@widgets/<widget-name>` rather than relative paths.

## 5. Validate

1. Lint and build the widget library and showcase:

    ```sh
    npx nx run-many -t lint -p widgets-<widget-name>,showcase --skip-nx-cache
    npx nx run-many -t build -p widgets-<widget-name>,showcase --skip-nx-cache
    ```

2. Run `npx nx serve showcase` and verify:
    - the widget renders in its workspace and preset
    - interactions and outputs work
    - layouts hold at `sm`, `md`, and `lg`
    - switching all token libraries and light/dark mode updates colors, typography, radii, and shadows
    - keyboard focus and accessible names are intact
3. Update docs via `doc-manager` and the library README via `readme-manager` when behavior or showcase coverage changes.
4. Confirm every widget has its own library with `components/`, `models/`, and `constants/` folders and no widget files remain in `apps/showcase/src/app/features/workbench/widgets`.

## 6. Report

- Widget libraries and files added, moved, or changed.
- Models and constants extracted.
- Workbench registrations and workspace configuration updated.
- Validation performed and any visual checks not run.
