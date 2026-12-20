---
name: widget-kit-manager
description: Creates, moves, and refactors shared widget components under libs/widget-kit, keeping widget remotes decoupled through type:widget-lib boundaries, explicit inputs and slots, and domain services for API calls. Use when a component is duplicated or shared by multiple widgets, when promoting a widget-local component, or when choosing between design system, widget-kit, widget-frame, and service placement.
---

# Widget Kit Manager

This skill owns shared widget component libraries under `libs/widget-kit` and the promotion of widget-local components into them.
The guiding principle is to share code through libraries, never by importing one widget from another, and to keep transport and host context at the boundaries.

Read `AGENTS.md` and `.github/instructions/angular-instructions.md` first; read `.github/instructions/nx-instructions.md` when touching Nx project configuration.
Read `docs/adr/0028-place-shared-widget-components-in-widget-kit-libraries.md` and `docs/shared-widget-components.md` before placing, creating, or moving shared widget components.
Shared domain services belong to `mock-services-manager` and `state-management`, generic design system primitives to `ds-manager`, widget remotes and workbench wiring to `widget-manager`, shared SCSS and styling rules to `styling-manager`, docs and indexes to `doc-manager`, package READMEs to `readme-manager`, and decision records to `adr-creator`.
Every path is relative to the project root.

## 1. Decide placement

Choose the first option that fits:

1. Generic UI with no domain, workbench, or API knowledge: `@design-system/<domain>` through `ds-manager`.
2. Component needed identically by two or more widgets with domain or workbench-adjacent behavior: `libs/widget-kit/<domain>`.
3. Widget shell chrome tied to `WidgetChromeInputs` or `WidgetAction`: `@widget-frame/widget-frame` through `widget-manager`.
4. Domain models and API calls: `libs/<domain>-service` through `mock-services-manager`.
5. Generic host-remote contracts, channels, or cross-widget state: `@shared-state/shared-state` through `state-management`.
6. Single-widget component: keep it in `apps/widgets/<widget-name>/src/app/components/`.

Do not create a widget-kit package before a second consumer exists or the shared behavior is an explicit requirement.
Do not import one widget remote from another, and do not put shared widget components in `apps/showcase`, `@shared-state/shared-state`, or `@design-system/*`.

## 2. Create a library when needed

Group components by domain or cohesive family, one Nx library per family, not one per component.
Mirror `libs/widget-frame` for the package layout and build setup:

- `libs/widget-kit/<domain>/project.json` with name `widget-kit-<domain>`, tags `["scope:widgets", "type:widget-lib"]`, and an `@nx/angular:package` build target writing to `dist/libs/widget-kit/<domain>`.
- `ng-package.json` with `dest: "../../dist/libs/widget-kit/<domain>"`, `entryFile: "src/index.ts"`, and `lib.styleIncludePaths: ["../../design-system/styles/scss"]` when the library uses `@design-system/styles`.
- `package.json` with `@widget-kit/<domain>`, peer dependencies for Angular and the design system packages it uses, and `sideEffects: false`.
- `tsconfig.json`, `tsconfig.lib.json`, `tsconfig.lib.prod.json`, `src/index.ts`, `README.md`, `docs/index.md`, and a component doc following the package docs layout.
- A `tsconfig.base.json` path alias `@widget-kit/<domain>` to `./libs/widget-kit/<domain>/src/index.ts`.
- An entry in `createSharedConfig()` in `tools/module-federation/shared.ts` for `@widget-kit/<domain>` so the host and remotes share one module identity and one service instance.
- `wk-` selectors and `Wk` class names.

Update the root `docs/index.md` Packages group and the workspace project docs when the package is added.
Do not add release or publishing configuration unless publishing is explicitly decided; widget-kit packages start as workspace libraries like `libs/widget-frame`.

## 3. Implement the shared component

- Use signal `input()`, `output()`, `model()`, `computed()`, and content projection slots, with `.ts`, `.html`, and `.scss` files.
- Accept IDs, context, and data through inputs and emit outputs; do not inject widget state services or depend on `WidgetHostInputs`.
- Let each widget adapt shared outputs to `onAction`, frame inputs, and channel identity.
- Use `@design-system/*` primitives and `@design-system/styles` mixins; keep local SCSS to composition and verify density, token libraries, light and dark schemes, accessibility, focus, and reduced motion.
- When the component needs API data, inject a domain service from `libs/<domain>-service` or an internal service; never inject `HttpClient` directly.
- Use `rxResource` for Observable loading and expose loading, error, and retry states when the async flow is part of the shared behavior.
- Keep per-widget mutable state in the widget or component instance; shared singleton service state is for intentionally shared data.
- Use `injectWidgetChannel` or generic shared-state contracts only when the widget supplies identity; do not add widget-specific types or defaults to a shared library.

## 4. Promote a widget-local component

1. Confirm the component is reusable by a second widget and choose its layer using Step 1.
2. Move the component, styles, and shared view models to the target library, and keep widget-specific wrappers in the widget.
3. Replace the duplicate widget-local copies and imports.
4. If the component needs shared data, extract or extend a domain service and register it in `createSharedConfig()`.
5. When near-identical components differ only by labels or content, keep one configurable component with inputs and slots instead of forking.
6. Update widget metadata and docs only when widget behavior changes.

## 5. Validate

1. Run style lint and affected checks:

    ```sh
    npm run lint:styles
    npx nx run-many -t lint -p widget-kit-<domain>,widgets-<name>,showcase --skip-nx-cache
    npx nx run-many -t build -p widget-kit-<domain>,widgets-<name>,showcase --skip-nx-cache
    ```

2. Confirm `@nx/enforce-module-boundaries` reports no imports of showcase or widget remotes in the new library and no widget-to-widget imports.
3. Serve showcase with each consuming widget remote and verify the shared component in the host and in standalone previews at `sm`, `md`, and `lg` density, in every token library, and in both color schemes.
4. Verify loading, error, retry, empty, keyboard focus, accessible names, and reduced motion states.
5. Update docs with `doc-manager`, package README with `readme-manager`, and the widget-kit references when conventions change.

## 6. Report

- Chosen placement and why.
- Files added, moved, or changed, including exports, services, shared config, path alias, docs, and READMEs.
- Duplicate widget-local code removed.
- Validation performed and any visual or runtime checks not run.
