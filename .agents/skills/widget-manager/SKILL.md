---
name: widget-manager
description: Creates, moves, renames, and edits showcase workbench widgets, each packaged as an independently deployable Module Federation remote under apps/widgets/<domain>/<widget-group>/<widget> and rendered by showcase through the shared Angular runtime. Covers the grouped remote layout with models and constants, domain group records, lifecycle records, registry-backed generation, module federation config, stable IDs across moves, token-driven styling across token libraries and densities, workbench registration, compact mobile layout, Storybook stories, concept-split mocks, and section-split docs under widget storybook/ folders, and validation. Use when creating, editing, moving, renaming, or refactoring a widget in apps/widgets/<domain>/<widget-group>/<widget> or apps/showcase/src/app/features/workbench. Shared components used by multiple widgets belong to widget-kit-manager and libs/widget-kit; never import a component from another widget.
---

# Widget Manager

This skill owns showcase workbench widgets and their Module Federation remotes under `apps/widgets/<domain>/<widget-group>/<widget>`.
Each widget is an independently deployable Angular remote that exposes `./Widget` and `./Metadata`, and showcase loads it at runtime through the shared Angular and design system runtimes.
The domain folder matches the widget's `domain:<id>` tag and the group matches `configuration/domains/<domain>.json`.
App composition, workspace topology and widget selection or ordering belong to `app-creator`; this skill owns widget remote implementation and workbench registration.
Read `configuration/docs/index.md` for configuration documentation, and read `configuration/docs/widget-lifecycle.md` when changing lifecycle records, reviewing the Lifecycle console, or following the manual retirement, replacement, merge and deletion procedure; lifecycle changes stay in reviewed configuration with no mutation tooling.
Nx names, container names, widget type IDs, ports and build artifact paths stay stable through path moves and maintainer transfers; see [ADR 0005](../../../docs/adr/0005-widget-layout-generator-local-development-and-tests.md).

Read `AGENTS.md`, `.github/instructions/angular-instructions.md`, and `.github/instructions/mobile-instructions.md` first.
Read `.github/instructions/nx-instructions.md` when touching Nx project configuration, `.github/instructions/dates-instructions.md` when touching date or time behavior, `.github/instructions/test-ids-instructions.md` when adding or changing `data-test` attributes, and `.github/instructions/storybook-instructions.md` for Storybook stories, docs, or widget `storybook/` folders.
Read `docs/adr/0003-widget-remotes-contract-and-interop.md` before changing shared runtime, widget contracts, or host-remote communication.
Reusable design system primitives belong to `ds-manager`, shared widget components to `widget-kit-manager` and `libs/widget-kit/<domain>`, shared SCSS and styling rules to `styling-manager`, interop messaging and host commands to `interop-manager`, docs and indexes to `doc-manager`, package READMEs to `readme-manager`, and state ownership to `state-management`.
Host shell, global chrome, runtime configuration and catalogue loading belong to `showcase-host-manager`; end-of-work conformance scoring and core requests belong to `showcase-rubric`.
Every path is relative to the project root.

## Index

Read only the files a step needs.

| File                                            | Read when                                                                     |
| ----------------------------------------------- | ----------------------------------------------------------------------------- |
| `references/creating-a-widget.md`               | Generating a remote or checking generated structure and federation config.    |
| `references/component-and-token-conventions.md` | Writing or reviewing widget component code, SCSS, or token and theme usage.   |
| `references/widget-grids.md`                    | Adding or changing a grid, grid state, grid editing, or grid server queries.  |
| `references/widget-charts.md`                   | Adding or changing a chart, chart state, credits, or chart tests.             |
| `references/widget-dialogs.md`                  | Opening another widget in a host dialog or receiving optional dialog context. |
| `references/widget-stories.md`                  | Adding or updating widget Storybook stories, mocks, docs, or config.          |
| `references/renaming-a-widget.md`               | Renaming an existing widget remote, its widget type, test IDs, or docs.       |
| `references/workbench-registration.md`          | Wiring a widget into the showcase workbench and remote manifest.              |
| `references/widget-specifics.md`                | Starting any widget task; check for existing per-widget notes before editing. |

## 1. Identify the widget

1. Check `references/widget-specifics.md` for notes about the target widget or feature.
2. If the widget already exists, work in `apps/widgets/<domain>/<widget-group>/<name>` and keep its exposed default export, remote container name, widget type and build output path stable unless the task is an explicit rename; for renames, follow `references/renaming-a-widget.md`.
3. If it is new, choose a registered owning project in `configuration/projects/<project-id>.json`, choose a controlled group in `configuration/domains/<domain>.json`, create the remote in Step 2, and record notable behavior in `references/widget-specifics.md`.

## 2. Create the widget remote

Run the generator instead of hand-scaffolding, one widget at a time:

```sh
NX_TUI=false NX_DAEMON=false npx nx g @workspace/widget-plugin:widget-library <name> --project <project-id> --group <widget-group>
npx nx run local-widget-host:sync-manifest
npx nx run projects:sync-codeowners
npx nx run projects:check
npx nx run ports:check
```

`--project` and `--group` are required, the generator derives the grouped path, writes a default experimental lifecycle record and never edits host files.
Do not reuse an existing widget name, Nx project name, container, widget type or port.
Keep generated `project:<id>` and `domain:<id>` tags aligned with the project registry and group records aligned with `configuration/domains/<domain>.json`.
Read `references/creating-a-widget.md` for generated files, Rspack and federation helpers, state placement and widget-local test layout.
Widget-local Playwright tests are optional; the generator does not scaffold `tests/`, `playwright.config.ts`, or an `e2e` target.
When a widget owns browser tests, follow the direct Playwright widget pattern in [testing.md](../../../docs/testing.md).
Delete or replace the generated persisted-state scaffold when the widget intentionally keeps only transient placement state.
Use `configuration/docs/widget-onboarding.md` for the complete onboarding sequence.

## 3. Implement the widget

Open `references/component-and-token-conventions.md` for the content-only `host` input contract, `app-widget-content` layout, primitives, accessibility and token requirements.
Widgets declare the single `host` input, derive `appId`, `widgetId` and `workspaceId` signals with `widgetHostIdentity(this.host)`, and render content only; the host owns `app-widget-frame` across workspace, dialog, and preview variants.
Widgets consume optional `host().features` access for admin-controlled features and declare those features in metadata; previews and hosts that omit `features` use default all-allowed access.
Use `injectInterop()` and the `@interop/interop` message catalog for typed pub/sub instead of importing peer widgets or using DOM events.
Open another widget only through `HostCommandType.WidgetDialogOpen` from `HostCommandService`, targeting its stable `widgetType`; read optional context from `host().dialog?.context` and never import or render a peer widget directly; see `references/widget-dialogs.md`.
Keep all date and time logic in `DateService` from `@date-service/date-service`; format templates with `dsDate` from `@design-system/pipes` or template-only Angular `DatePipe`, and never use native Date APIs or direct Luxon in widget code.
Keep pure helpers in the widget's `src/app/utils/` folder, grouped by concept into focused `*.utils.ts` files, never colocated beside components; keep significant constants in `src/app/constants/` in their own `*.constants.ts` files, one file per concern.
Keep styles token-driven so they respond to the host design system service and CSS variables after federation loading.
Widgets render inside the compact stacked feed below `lg` as full-width cards, so do not assume a fixed desktop width or hide essential controls behind hover or horizontal overflow.
Touch-sized controls and form text come from the design system; keep widget toolbars, filters, grids and action rows wrapped or scrollable at narrow widths.
Open `references/widget-grids.md` for grid work, `references/widget-charts.md` for chart work, and `references/widget-stories.md` for Storybook stories, mocks, and docs.
Put widget stories, concept-split `storybook/mocks/` files, section-split `storybook/docs/` files, `storybook/<widget>.docs.ts` component inventories, and `storybook/tsconfig.json` under the widget's `storybook/` folder, render the real widget with `@workspace/storybook` helpers, expose a resizable widget frame story, wire host actions to Actions, and keep the required loading, mock data, and error story exports; see [storybook.md](../../../docs/storybook.md).
Load `chart-manager` for chart-specific work and `styling-manager` for widget SCSS changes.

## 4. Register in the workbench

Open `references/workbench-registration.md` when adding or changing a widget's showcase entry.
Read `apps/showcase/docs/module-federation.md` when changing the remote manifest, shared runtime or host federation config.
The workbench loads widgets remotely through `RemoteWidgetLoader` with `loadRemote`, models async state with `resource()`, and renders components through `NgComponentOutlet`.
Do not add static imports of widget components in showcase.
Unavailable or failed remotes surface through the existing catalog and loading error states without blocking other placements.

## 5. Validate

1. Lint and build the widget remote and showcase; include `widget-kit-<domain>` when the widget uses a shared widget component:

    ```sh
    NX_TUI=false npx nx run-many -t lint -p widgets-<name>,showcase --skip-nx-cache
    NX_TUI=false npx nx run-many -t build -p widgets-<name>,showcase --skip-nx-cache
    ```

2. Start the local backend, gateway, showcase and selected widget dev servers as needed, and verify the host and standalone preview.
3. Run widget-local Playwright tests with `npx nx run widgets-<name>:e2e` when the widget owns them.
4. Run `npx nx run design-system:storybook`, `npx nx run design-system:build-storybook`, and `npm run test:deploy-storybook` after adding or changing widget stories or mocks; run `npm run storybook:docs:check` after changing widget stories, widget Storybook docs, or widget docs markdown; see `references/widget-stories.md`.
5. Run ownership, port, interop and docs checks after metadata, tags, shared packages or docs change.
6. Run `npm run stop:local` before showcase Playwright runs when backend, seed, release fixture or inventory changed.
7. Follow `configuration/docs/widget-onboarding.md` for fixture setup, access rules, mobile checks and final validation.
8. Run `tests/shell/widget-dialogs.spec.ts` and update `tests/shell/mobile.spec.ts` when widget dialog triggering, context consumption, resizing, movement, close confirmation, or bottom-sheet behavior changes.
9. Run `showcase-rubric` on the completed widget change, resolve blockers, and include its dimension scores, core or owner requests in the report.

## 6. Report

- Widget remotes and files added, moved or changed.
- Models and constants extracted.
- Shared runtime config, generated development manifest or workbench registrations updated.
- Validation performed and any visual or mobile checks not run.
- Rubric score summary and any core or owner requests.
