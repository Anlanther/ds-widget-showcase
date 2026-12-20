---
name: widget-manager
description: Creates, moves, and edits showcase workbench widgets, each packaged as an independently deployable Module Federation remote under apps/widgets and rendered by showcase through the shared Angular runtime. Covers the per-widget remote layout with models and constants, module federation config, token-driven styling across token libraries and densities, workbench registration, validation, and widget-specific conventions. Use when creating, editing, moving, or refactoring a widget in apps/widgets or apps/showcase/src/app/features/workbench. Shared components used by multiple widgets belong to widget-kit-manager and libs/widget-kit; never import a component from another widget.
---

# Widget Manager

This skill owns showcase workbench widgets and their Module Federation remotes under `apps/widgets`.
Each widget is an independently deployable Angular remote that exposes `./Widget` and `./Metadata`, and showcase loads it at runtime through `apps/showcase/public/module-federation.manifest.json` using shared singleton Angular and design system runtimes.

Read `AGENTS.md` and `.github/instructions/angular-instructions.md` first; read `.github/instructions/nx-instructions.md` when touching Nx project configuration.
Read `docs/adr/0008-share-runtime-singletons-across-remotes.md` and `docs/adr/0009-use-typed-widget-contract-and-shared-state.md` before changing shared runtime, widget contracts, or host-remote communication.
Read `docs/adr/0024-widget-pubsub-channels-with-typed-messages.md`, `apps/showcase/docs/app-channels.md`, and `libs/shared-state/docs/widget-channels.md` when changing widget messaging or app channel behavior.
Reusable design system primitives belong to `ds-manager`, shared widget components used by multiple widgets to `widget-kit-manager` and `libs/widget-kit/<domain>`, shared SCSS and styling rules to `styling-manager`, docs and indexes to `doc-manager`, package READMEs to `readme-manager`, and state ownership, persistence, and cross-remote state patterns to `state-management`.
Every path is relative to the project root.

## Index

Read only the files a step needs.

| File                                            | Read when                                                                     |
| ----------------------------------------------- | ----------------------------------------------------------------------------- |
| `references/component-and-token-conventions.md` | Writing or reviewing widget component code, SCSS, or token/theme usage.       |
| `references/workbench-registration.md`          | Wiring a widget into the showcase workbench and remote manifest.              |
| `references/widget-specifics.md`                | Starting any widget task; check for existing per-widget notes before editing. |

## 1. Identify the widget

1. Check `references/widget-specifics.md` for notes about the target widget or feature.
2. If the widget already exists, work in `apps/widgets/<name>` and keep its exposed default export and remote container name stable.
3. If it is new, create the remote in Step 2 and record notable behavior in `references/widget-specifics.md`.

## 2. Create the widget remote

Run the local Nx generator instead of hand-scaffolding:

```sh
npx nx g @workspace/widget-plugin:widget-library <name>
```

- Pass a kebab-case name such as `notes`; widget names never end with `-widget` because all remotes live under `apps/widgets`, and a trailing `-widget` is stripped when provided.
- The generator creates `apps/widgets/<name>` as an Angular application built with Rspack through `@nx/angular-rspack` and `@nx/rspack/plugin` inferred targets, with `module-federation.config.ts`, `rspack.config.ts`, `src/main.ts`, `src/bootstrap.ts`, `src/widget.ts`, `src/index.html`, `src/styles.scss`, `src/remote/remote-shell.ts`, `src/app/components/`, `src/app/models/`, and `src/app/constants/` files, `README.md`, and `docs/index.md`.
- Generated remotes configure the `libs/design-system/styles/scss` Sass include path, include the shared base reset in `src/styles.scss`, and generate minimal component SCSS.
- It also writes `src/app/constants/<name>.metadata.ts`, exposes it as `./Metadata`, registers the remote in `apps/showcase/public/module-federation.manifest.json` on the next free port in the widget range defined in `tools/ports/ports.json`, adds the project to `apps/showcase/project.json` `implicitDependencies`, and ensures `@nx/rspack/plugin` is registered in `nx.json`. Widget dev server ports stay container-internal behind the `local-widget-host` gateway, so the generator does not add them to devcontainer `forwardPorts`. CI needs no edit because `npx nx run-many -t lint` and `-t build` pick up new projects automatically.
- Generated `project.json` files use tags `scope:widgets` and `type:widget-remote`; remotes may depend on `type:widget-lib` libraries such as `@widget-kit/*` and `@widget-frame/widget-frame`, but never on another `type:widget-remote` or on `type:app`.
- Use `--port <port>` to override the assigned remote port, `--icon <icon-name>` to change the standalone preview and menu icon, and `--type`, `--description`, `--category`, and `--tags` to set widget metadata.
- Shared Angular and design system singletons come from `tools/module-federation/shared.ts`; use that helper in new federation configs rather than hand-writing a shared map.
- Rspack federation overrides for emitting `remoteEntry.js`, module output, workspace resolution, chunk settings, and disabling the dev-server client on remotes live in `tools/module-federation/rspack.ts`.
- Keep the remote dev-server client disabled; otherwise the remote's dev client executes inside the host page and causes reload loops.
- Read `tools/widget-plugin/docs/widget-library.md` when changing the generator itself.
- Widget component styles use `@use "index" as ds;` and `@design-system/styles` helpers together with design-system primitives instead of duplicating global resets, surfaces, tones, typography, focus rings, and empty or status states; read `styling-manager` before changing widget styling.

Every widget keeps this structure under `src/`:

```text
main.ts
bootstrap.ts
widget.ts
index.html
styles.scss
remote/remote-shell.ts
app/components/<name>.{ts,html,scss}
app/models/<thing>.model.ts
app/constants/<thing>.constants.ts
```

- `main.ts` imports `bootstrap.ts`; `bootstrap.ts` boots the standalone remote preview with `provideDesignSystem`.
- `widget.ts` default-exports the widget component and is the module exposed as `./Widget`.
- `src/app/constants/<name>.metadata.ts` default-exports the widget's `WidgetMetadata` and is exposed as `./Metadata`; keep widget-level catalog metadata here, not in showcase workspace tabs.
- `module-federation.config.ts` is the typed Module Federation plugin config; `rspack.config.ts` builds it with `createConfig` from `@nx/angular-rspack` and `createFederationOverrides`.
- Generated dev server ports come from `devServer.port` in `rspack.config.ts`; `serve` depends on `showcase:serve` and `serve-static` serves `dist/apps/widgets/<name>/browser`.
- Put widget-local child components in `src/app/components/`; when a second widget needs the same component, promote it through `widget-kit-manager` instead of copying it or importing another widget.
- Put domain interfaces, widget state interfaces, types, and type guards in `src/app/models/`, one file per concept.
- Put options, messages, default state, and key lists in `src/app/constants/`, one file per concern; host mock data for each widget remote lives in `libs/testing-utils/src/lib/mock-data/`.
- Keep each widget's state interfaces, defaults, type guards, and catalog metadata values inside that widget remote so widget projects stay decoupled; never add widget-specific state types, defaults, values, or widget kind maps to `@shared-state/shared-state` or another widget.
- From components in `src/app/components/`, import models with `../models/...` and constants with `../constants/...`.
- Keep component files free of inline interfaces and large static data.
- Render every widget template with `app-widget-frame` from `@widget-frame/widget-frame` instead of `ds-card`, and pass the frame chrome inputs from the shared widget contract.

## 3. Implement the widget

Open `references/component-and-token-conventions.md` for shared contract inputs, primitives, accessibility, and token/theme requirements.
Widgets declare `appId` with `widgetId` and `workspaceId`; use `injectWidgetChannel()` for typed pub/sub instead of importing peer widgets or using DOM events.
Keep styles token-driven so they respond to the host's design system service and CSS variables after federation loading.

## 4. Register in the workbench

Open `references/workbench-registration.md` when adding or changing a widget's showcase entry.
Read `apps/showcase/docs/module-federation.md` when changing the remote manifest, shared runtime, or host federation config.
The workbench loads widgets remotely through `RemoteWidgetLoader` with `loadRemote`, models async state with `resource()`, and renders components through `NgComponentOutlet`; do not add static imports of widget components in showcase.

## 5. Validate

1. Lint and build the widget remote and showcase; include `widget-kit-<domain>` when the widget uses a shared widget component:

    ```sh
    npx nx run-many -t lint -p widgets-<name>,showcase --skip-nx-cache
    npx nx run-many -t build -p widgets-<name>,showcase --skip-nx-cache
    ```

2. Run the local widget gateway, showcase, and selected widget dev servers in separate terminals:

    ```sh
    npx nx run local-widget-host:serve
    npx nx run showcase:local
    npx nx run local-widget-host:serve-widgets --widgets=<name>
    ```

    Reload the showcase page after starting or stopping widget dev servers.
    Or run the host and one remote directly, for example:

    ```sh
    npx nx run-many -t serve -p showcase widgets-<name>
    ```

    Verify in the served showcase host at `http://localhost:4200` and in the standalone remote preview at `http://localhost:4300/widgets/<container>/` (use the container name from the manifest):
    - the widget renders with its host-supplied state through the Module Federation remote
    - interactions and outputs work
    - layouts hold at `sm`, `md`, and `lg`
    - switching all token libraries and light/dark mode updates colors, typography, radii, and shadows inside remote widgets
    - keyboard focus and accessible names are intact
    - the remote build emits `dist/apps/widgets/<name>/browser/remoteEntry.js`

3. Update docs via `doc-manager` and the widget README via `readme-manager` when behavior or showcase coverage changes.
4. Confirm every widget has its own remote under `apps/widgets/<name>` with `src/app/components/`, `src/app/models/`, `src/app/constants/`, and remote entry files, and no widget files remain in `apps/showcase/src/app/features/workbench/widgets`.

## 6. Report

- Widget remotes and files added, moved, or changed.
- Models and constants extracted.
- Shared runtime config, manifest, or workbench registrations updated.
- Validation performed and any visual checks not run.
