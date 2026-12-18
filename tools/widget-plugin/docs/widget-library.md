# Widget Remote Generator

`@workspace/widget-plugin:widget-library` scaffolds a showcase widget Module Federation remote under `apps/widgets/<widget-name>`.

## Usage

```sh
npx nx g @workspace/widget-plugin:widget-library notes-widget
npx nx g @workspace/widget-plugin:widget-library notes --port 4210 --icon bell
```

The generator appends `-widget` when the name does not already end with it, uses the next free port after the existing remotes when `--port` is omitted, and defaults the standalone preview icon to `grid`.
It rejects non-kebab-case names, an existing `apps/widgets/<widget-name>` directory, and a port already used by a manifest remote.

## Generated output

- `apps/widgets/<widget-name>/` with `project.json` containing `serve` and `serve-static` targets, `tsconfig.json`, `tsconfig.app.json`, typed `module-federation.config.ts`, `rspack.config.ts`, `README.md`, and `docs/index.md`.
- `src/main.ts`, `src/bootstrap.ts`, `src/widget.ts`, `src/index.html`, `src/styles.scss`, and `src/remote/remote-shell.ts` for the remote entry and standalone preview.
- `apps/widgets/<widget-name>/src/app/components/<widget-name>.{ts,html,scss}` using the shared card header inputs and the `@shared-state/shared-state` widget contract inputs (`widgetId`, `workspaceId`, `onAction`).
- `apps/widgets/<widget-name>/src/app/models/<base-name>.model.ts` and `apps/widgets/<widget-name>/src/app/constants/<base-name>.constants.ts`.
- A manifest entry in `apps/showcase/public/module-federation.manifest.json` for the assigned port, an `implicitDependencies` entry in `apps/showcase/project.json`, and `@nx/rspack/plugin` in `nx.json` when missing.
- The Nx project in the lint and build lists in `.github/workflows/ci.yml`.

The remote dev server runs on the assigned port and serves `remoteEntry.js`.
The generated `serve` target depends on `showcase:serve`, and `serve-static` serves `dist/apps/widgets/<widget-name>/browser` for production-like checks.

The generator does not edit `tsconfig.base.json`: widgets are application remotes, not published packages, and are loaded through Module Federation rather than path aliases.

## Follow-up

- Register the widget kind in `apps/showcase/src/app/features/workbench/models/workbench.model.ts`, the remote mapping in `apps/showcase/src/app/features/workbench/constants/widget-remotes.constants.ts`, and workspace entries in `apps/showcase/src/app/features/workbench/constants/workspace-tabs.constants.ts`, then update docs with `doc-manager`.
- Update `docs/workspace.md`, `docs/design-system-development.md`, and the root `docs/index.md` package list when the new remote should appear in workspace project lists.
- Keep widget state interfaces, defaults, and type guards inside the generated widget remote; do not add widget-specific state to `libs/shared-state` or another widget.
- Shared Angular and design system singletons live in `tools/module-federation/shared.ts`, and Rspack federation overrides in `tools/module-federation/rspack.ts`; keep widget federation configs on those helpers.
