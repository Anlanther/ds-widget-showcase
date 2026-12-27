# Renaming a Widget Remote

Use when renaming an existing widget remote from `<old>` to `<new>` across its directory, Nx project, container, widget type, test IDs, and docs.

Rename every identity below in one pass.
A partial rename leaves stale imports, a missing manifest entry, or a widget type with no matching remote.

## 1. Move and rename the remote files

- Move `apps/widgets/<domain>/<widget-group>/<old>` to `apps/widgets/<domain>/<widget-group>/<new>` with a file move so git history follows; if changing groups, update the registered group record and move to the new group path while keeping the owning project's `project:<id>` and `domain:<id>` tags unchanged.
- Rename widget-named files to the new name: `src/app/<new>.{ts,html,scss}`, `src/app/state/<new>.store.ts`, `src/app/constants/<new>.metadata.ts`, `src/app/constants/<new>.constants.ts`, `src/app/models/<new>.models.ts` (match the existing singular or plural suffix), `docs/<new>.md`, and widget-specific helpers such as `<old>-*.ts`.
- Rename widget-specific symbols to match sibling widgets: `Old` to `New`, `OldStore` to `NewStore`, `OLD_*` constants to `NEW_*`, selector `app-<old>` to `app-<new>`, and root test ID `<old>-root` to `<new>-root`.
- Update imports in `src/widget.ts`, `src/remote/remote-shell.ts`, and every component, model, constant, and state file.
- Leave shared libraries and services alone unless the request includes them: `@widget-kit/<domain>`, `libs/widget-kit/<domain>`, `@<domain>-service`, and their scopes and package names keep their domain wording.

## 2. Update the remote identity

Change all of these together:

- `apps/widgets/<domain>/<widget-group>/<new>/project.json`: set `name` to `widgets-<new>`, `sourceRoot` to `apps/widgets/<domain>/<widget-group>/<new>/src`, keep tags `scope:widgets`, `type:widget-remote`, `project:<id>` and `domain:<id>`, and set `targets.serve-static.options.staticFilePath` to the stable `dist/apps/widgets/<new>/browser`.
- `apps/widgets/<domain>/<widget-group>/<new>/module-federation.config.ts`: set `name` to `widgets_<new_with_underscores>` and `exposes["./Metadata"]` to `./src/app/constants/<new>.metadata.ts`.
- `apps/widgets/<domain>/<widget-group>/<new>/rspack.config.ts`: set `outputPath.base` to `../../../../../dist/apps/widgets/<new>` and keep `devServer.port` unchanged so no port registry edit is needed; keep the shared `../../../../../tools` and `../../../../../libs` relative paths.
- Run `npx nx run local-widget-host:sync-manifest` to replace the local development manifest key `widgets_<old_with_underscores>` with `widgets_<new_with_underscores>`, keeping the same URL and port; never hand-edit `apps/showcase/public/module-federation.manifest.json`.
- Do not edit `apps/showcase/project.json` `implicitDependencies`; the generator and manifest-driven discovery do not use a per-widget host dependency list.
- `apps/widgets/<domain>/<widget-group>/<new>/src/app/constants/<new>.metadata.ts`: set `type` to `<new>`, the display `name`, and tags that include `<new>`.
- Rename `configuration/widgets/<old>.json` to `configuration/widgets/<new>.json` and update `widgetType`; keep lifecycle state, review date and any disposition target aligned with the new stable ID.
- Update `apps/widgets/<domain>/<widget-group>/<new>/playwright.config.ts` output directories to `../../../../../test-results/...` and `../../../../../playwright-report/...` when widget-local tests exist.
- `apps/showcase/README.md`: update the `--widgets=` list in `local-widget-host:serve-widgets` to the new short name.

## 3. Update widget type references and local state

- Update `<old>` widget type strings in `tools/local-backend/catalog/app-catalog.seed.mjs` `widgetTypes`, showcase mock data, and any other static catalog or seed source.
- Do not rename unrelated domain strings such as library names, package names, or app names whose only resemblance is the word.
- An existing `tmp/local-backend/state.json` keeps its stored catalog when `seeded: true`, so the old widget type survives in local state; delete or reset the state file, or re-add the widget, when testing the rename locally.

## 4. Rename test IDs and scope

- Rename the widget test ID scope from `<old>` to `<new>` when `<new>` is at most 10 characters, matching the sibling `core-grid` convention.
- Update component host metadata, template `data-test` and `testId` values, and dynamic IDs built in TS such as `<new>-conversation-<id>`.
- Update the Scope IDs table in `.github/instructions/test-ids-instructions.md` and the Test IDs section of the widget docs.
- Keep shared library scopes such as `wkchat` unchanged.

## 5. Update documentation

- Widget docs: `README.md`, `docs/index.md`, and `docs/<new>.md`.
- Group docs: update the nearest `apps/widgets/<domain>/docs/index.md` row with the grouped relative path and `apps/widgets/docs/index.md` when the domain changes; group folders have no README.
- Root docs: update `docs/index.md` only for a top-level group change, plus `docs/workspace.md`, `docs/workspace-projects/applications-and-widgets.md` widget paragraph and seed description, and `docs/design-system.md` seed description.
- Showcase docs: `apps/showcase/docs/apps-directory.md` if the seeded widget type changed.
- Shared library docs that run widget validation commands, such as `libs/widget-kit/<domain>/docs/<domain>.md`.
- ADRs that reference the widget path or name, without rewriting historical decisions.
- `.agents/skills/widget-manager/references/widget-specifics.md`: update the Existing widget remotes table row.
- Follow `doc-manager` and `readme-manager` for docs and README changes.

## 6. Search for stragglers

Run a case-insensitive `rg` across the repo for the old identity before validating:

- `widgets-<old>`, `widgets_<old_with_underscores>`, `widgets/<old>`, `apps/widgets/<domain>/<widget-group>/<old>`, `configuration/widgets/<old>.json`
- `<old>.metadata`, `<old>.store`, `<old>.constants`, `<old>.models`
- the old class name, store name, constant prefix, selector, and test ID prefix
- the old widget type string used in seeds and metadata

Fix every hit except legitimate shared library names such as `@widget-kit/chat`, `@chat-service/chat-service`, `libs/widget-kit/chat`, and `widget-kit-chat`.

## 7. Validate

1. Lint the renamed widget and showcase:

    ```sh
    NX_TUI=false npx nx run-many -t lint -p widgets-<new>,showcase --skip-nx-cache
    ```

2. Build the renamed widget and confirm the remote entry exists:

    ```sh
    NX_TUI=false npx nx run widgets-<new>:build --skip-nx-cache
    ls dist/apps/widgets/<new>/browser/remoteEntry.js
    ```

3. Confirm Nx resolves the new project name, ports and generated manifest still pass:

    ```sh
    npx nx show projects | grep <new>
    npx nx run local-widget-host:sync-manifest
    npx nx run ports:check
    npx nx run projects:sync-codeowners
    npx nx run projects:check
    npm run test:tools
    ```

4. When the widget type changed, serve the showcase and verify the seeded app places the renamed widget and the standalone preview loads at `http://localhost:4300/widgets/widgets_<new_with_underscores>/`.
5. Run widget-local E2E tests with `npx nx run widgets-<new>:e2e` when the widget has them.

## 8. Report

- Files, directories, and symbols renamed.
- Remote identity, manifest, seed catalog, test ID scope, and docs updated.
- Validation performed and any browser, mobile, or E2E checks not run.
