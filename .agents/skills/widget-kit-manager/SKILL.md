---
name: widget-kit-manager
description: Creates, moves, and refactors shared widget components under libs/widget-kit, keeping widget remotes decoupled through type:widget-lib boundaries, explicit inputs and slots, and domain services for API calls. Use when a component is duplicated or shared by multiple widgets, when promoting a widget-local component, or when choosing between design system, widget-kit, host-owned widget-frame, and service placement.
---

# Widget Kit Manager

This skill owns shared widget component libraries under `libs/widget-kit` and the promotion of widget-local components into them.
The guiding principle is to share code through libraries, never by importing one widget from another, and to keep transport and host context at the boundaries.
`app-creator` may identify shared component opportunities during app planning; placement, library creation and implementation decisions remain in this skill.

Read `AGENTS.md`, `.github/instructions/angular-instructions.md`, and `.github/instructions/mobile-instructions.md` first; read `.github/instructions/nx-instructions.md` when touching Nx project configuration, `.github/instructions/dates-instructions.md` when touching date or time behavior, and `.github/instructions/test-ids-instructions.md` when adding or changing `data-test` attributes.
End-of-work conformance scoring and core requests belong to `showcase-rubric`.
Read `docs/adr/0004-shared-widget-libraries-and-toolkits.md`, `docs/shared-widget-components.md`, and `docs/design-system.md` before placing, creating, or moving shared widget components.
Shared domain services belong to `mock-services-manager` and `state-management`, interop messaging, channels, and host commands to `interop-manager`, generic design system primitives to `ds-manager`, widget remotes and workbench wiring to `widget-manager`, shared SCSS and styling rules to `styling-manager`, docs and indexes to `doc-manager`, package READMEs to `readme-manager`, and decision records to `adr-creator`.
Every path is relative to the project root.

## 1. Decide placement

Use the placement table and first-match rule in [shared-widget-components.md](../../../docs/shared-widget-components.md#placement).
Delegate generic UI to `ds-manager`, widget remotes to `widget-manager`, domain services to `mock-services-manager`, interop to `interop-manager`, state to `state-management`, styling to `styling-manager`, docs to `doc-manager`, READMEs to `readme-manager`, and decision records to `adr-creator`.
Never import one widget remote from another and never place shared widget components in `apps/showcase`, `@interop/interop`, `@shared-state/shared-state` or `@design-system/*`.

## 2. Create a library when needed

Follow [Creating a widget-kit library](../../../docs/shared-widget-components.md#creating-a-widget-kit-library) for package layout, tags, build setup, path aliases, shared config registration and `sharedPackages` registry records, then run `npx nx run projects:sync-codeowners` and `npx nx run projects:check`.

## 3. Implement the shared component

Follow [shared-widget-components.md](../../../docs/shared-widget-components.md) for API-backed components, host boundary rules, responsive behavior and toolkit packages.
Open `references/toolkit-exemplars.md` when adding or changing a composable toolkit family, controller, rule pack or shared component.

## 4. Promote a widget-local component

Follow [Promoting a widget-local component](../../../docs/shared-widget-components.md#promoting-a-widget-local-component), then run the validation steps below.

## 5. Validate

1. Run style lint and affected checks:

    ```sh
    npm run lint:styles
    npx nx run projects:check
    npx nx run-many -t lint -p widget-kit-<domain>,widgets-<name>,showcase --skip-nx-cache
    npx nx run-many -t build -p widget-kit-<domain>,widgets-<name>,showcase --skip-nx-cache
    ```

    Run the record's `consumerValidation` commands and `consumerSuites` for every supported consumer, for example `npx nx run widgets-core-grid:e2e` for `@widget-kit/grid`.

2. Confirm `@nx/enforce-module-boundaries` reports no imports of showcase or widget remotes in the new library and no widget-to-widget imports.
3. Serve showcase with each consuming widget remote and verify the shared component in the host and in standalone previews at `sm`, `md`, and `lg` density, in every token library, and in both color schemes.
4. Verify loading, error, retry, empty, keyboard focus, accessible names and reduced motion states.
5. Verify coarse-pointer portrait and landscape mobile behavior in narrow containers, including 44px touch targets, 16px form text, viewport-contained overlays and no horizontal overflow.
6. Add or update the colocated component story and verify its Docs page, controls, and Actions in the shared Storybook catalog; run `npx nx run design-system:storybook` or `npx nx run design-system:build-storybook` and `npm run test:deploy-storybook`.
7. For grid changes, run `tests/widgets/core-grid.spec.ts`, keep AG Grid development validations enabled in development, treat AG Grid console errors and warnings as failures, and verify edited definitions and pagination against `ds-paginator`.
8. For chart changes, run `npx nx run widgets-core-chart:e2e` and affected chart specs, verify chart modes, theme and density updates, persisted state, credits and mobile sizing, and treat Highcharts console errors and warnings as failures.
9. Update docs with `doc-manager`, package README with `readme-manager`, and the widget-kit references when conventions change.
10. Run `showcase-rubric` on the completed shared component or toolkit change, resolve blockers, and include its scores and any core or owner requests in the report.

## 6. Report

- Chosen placement and why.
- Files added, moved or changed, including exports, services, shared config, path alias, registry `sharedPackages` record, docs and READMEs.
- Duplicate widget-local code removed and supported consumers validated.
- Validation performed and any visual or runtime checks not run.
- Rubric score summary and any core or owner requests.
