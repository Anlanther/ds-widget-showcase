# Creating a Widget Remote

Read this when generating a new widget or checking generated remote structure and configuration.

## Generator behavior

- Run `NX_TUI=false NX_DAEMON=false npx nx g @workspace/widget-plugin:widget-library <name> --project <project-id> --group <widget-group>`.
- Run generators sequentially because port allocation reads the shared widget inventory.
- `--project` is required and must identify a registered project.
- `--group` is required and must identify a widget group in `configuration/domains/<domain>.json` for the project's domain.
- The generator validates the project registry, domain group registry and shared widget inventory, derives the domain from the project record, and creates the remote under `apps/widgets/<domain>/<widget-group>/<name>`.
- Pass a kebab-case name such as `notes`.
- A trailing `-widget` is stripped when provided.
- Do not reuse a widget name, Nx project name, container, widget type or port that already exists in the shared inventory.
- The generator rejects duplicate project, widget type, container and port entries.
- It never edits `apps/showcase/public/module-federation.manifest.json`, `apps/showcase/project.json` `implicitDependencies` or any other host file.
- Run `npx nx run local-widget-host:sync-manifest` after generation.
- Run `npx nx run projects:sync-codeowners` after adding the remote.
- The generator writes `configuration/widgets/<widget-type>.json` with experimental status and a review date; review it before release.
- The checked-in development manifest is generated from the inventory and is not the deployed catalogue.
- Use `--port <port>` to override the assigned remote port.
- Use `--icon <icon-name>` to change the standalone preview and menu icon.
- Use `--type`, `--description`, `--category`, and `--tags` to set widget metadata.

## Generated structure

Every widget keeps this structure under `src/`:

```text
main.ts
bootstrap.ts
widget.ts
index.html
styles.scss
storybook/<name>.stories.ts
storybook/<name>.docs.ts
storybook/tsconfig.json
storybook/docs/
  index.ts
  features.docs.ts
  design-system-components.docs.ts
  custom-components.docs.ts
  host-contract.docs.ts
  story-guide.docs.ts
storybook/mocks/
  index.ts
  story-args.mocks.ts
  spies.mocks.ts
  fixtures.mocks.ts        # add when fixtures exist
  providers.mocks.ts       # add when service overrides exist
  play.mocks.ts            # add when play helpers exist
remote/remote-shell.ts
app/<name>.{ts,html,scss}
app/components/<child>/<child>.{ts,html,scss}
app/state/<name>.store.ts
app/models/<thing>.model.ts
app/constants/<thing>.constants.ts
app/constants/<name>.metadata.ts
app/utils/<concern>.utils.ts
```

- `main.ts` imports `bootstrap.ts`.
- `bootstrap.ts` boots the standalone remote preview with `provideDesignSystem`.
- `widget.ts` default-exports the widget component and is exposed as `./Widget`.
- `src/app/constants/<name>.metadata.ts` default-exports `WidgetMetadata` and is exposed as `./Metadata`.
- Keep widget-level catalog metadata in that metadata file, not in showcase workspace tabs.
- `storybook/<name>.stories.ts` renders the widget inside the host-owned frame through the shared `WidgetStoryHost`, exposes the required resizable, window frame, loading, mock data, and error stories, frame controls, and Actions, and imports its mocks from `./mocks` and docs from `./docs`.
- `storybook/<name>.docs.ts` declares `DESIGN_SYSTEM_COMPONENTS` and `CUSTOM_COMPONENTS`, with the component section files re-exporting those inventories.
- `storybook/mocks/` splits widget story arguments and presets, action spies, fixtures, service providers and deferred or failing overrides, and play helpers into concept files re-exported by `storybook/mocks/index.ts`.
- `storybook/docs/` splits widget documentation content into content-only section files composed by `storybook/docs/index.ts` with `buildWidgetStoryDocs` from `@workspace/storybook` for `parameters.docs.description.component`.
- `docs/<name>.md` keeps the `## Features`, `## Design system components`, and `## Custom components` headings and is listed in `docs/index.md`.
- Keep Storybook files, mocks, docs, and `storybook/tsconfig.json` outside `src/` so the production remote build stays scoped to `src/`.
- Declare optional `publishes` and `subscribes` versioned interop wire values when the widget uses cross-widget messages.
- The generated widget includes a working persisted state slice in `model`, `constants` and `store` files.
- Keep widget-owned state types, defaults, schema versions, parsers and local state keys inside the widget.
- Delete or replace the generated persisted-state scaffold when the widget intentionally keeps only transient placement state.
- `module-federation.config.ts` is the typed Module Federation plugin config.
- `rspack.config.ts` builds it with `createConfig` from `@nx/angular-rspack` and `createFederationOverrides`.
- Generated dev server ports come from `devServer.port` in `rspack.config.ts`.
- `serve` depends on `showcase:serve`, and `serve-static` serves the stable build output `dist/apps/widgets/<name>/browser` regardless of the grouped source path.
- Keep the main widget component at `src/app/<name>.{ts,html,scss}` in the standard Angular app location.
- Put each widget-local child component in its own folder under `src/app/components/<child>/` with `<child>.{ts,html,scss}` files.
- Widget-local Playwright tests are optional; the generator does not scaffold `tests/`, `playwright.config.ts`, or an `e2e` target.
- When a widget owns widget-local tests, keep them in `apps/widgets/<domain>/<widget-group>/<name>/tests/` with an app-local `playwright.config.ts` and an `e2e` target in `project.json`.
- Target widget-local tests through the local widget gateway and start only the gateway and that widget dev server.
- Follow the direct Playwright widget pattern in [testing.md](../../../../docs/testing.md); use `openWidgetPreview` and `collectPageDiagnostics` from `@testing-utils/testing-utils`, and keep widget-specific readiness locators, data, and repeated third-party locators in a small local helper under the widget `tests/` folder.
- Reserve root `tests/` for showcase-level E2E flows that involve the host, apps, workspaces or multiple widgets.

## State and models

- Keep widget-local state files directly in `src/app/state/`.
- Name the widget store `<name>.store.ts` and companion services and pure helpers with descriptive prefixed names such as `<name>-grid-session.ts` or `<domain>-query.mapper.ts`.
- Create a `state/<domain>/` subfolder only when the widget owns multiple independent state domains.
- Keep simple transient widget state in the component.
- Persist widget-owned state through `PersistedWidgetState<TState>` and the shared `WidgetStateService` with `widgetStateKey({ appId, workspaceId, widgetId, key })`.
- Keep defaults, schema versions, parsers, migrations and local keys inside the widget and never call `/api` endpoints directly.
- Put domain interfaces, widget state interfaces, parsers and type guards in `src/app/models/`, one file per concept.
- Put options, messages, default state, schema versions, persisted state keys and key lists in `src/app/constants/`, one file per concern; keep significant constants in their own `*.constants.ts` file and out of component and utils files.
- Put pure utility functions in `src/app/utils/` only; never colocate `*.utils.ts` files beside components, and group helpers by category or concept into separate files.
- Host mock seed data for each widget remote lives in `libs/testing-utils/src/lib/mock-data/`.
- Keep widget-specific state types, defaults, parsers, values and widget kind maps out of `@shared-state/shared-state`, `@interop/interop` and other widgets.
- From the main component in `src/app/`, import models with `./models/...`, constants with `./constants/...`, utils with `./utils/...`, and state with `./state/...`.
- From child components in `src/app/components/<child>/`, use `../../models/...`, `../../constants/...`, `../../utils/...` and `../../state/...`.
- From files in `src/app/state/`, use `../models/...`, `../constants/...` and `../utils/...`.
- Keep component files free of inline interfaces and large static data.
- Render widget content only inside `app-widget-content` from `@widget-frame/widget-frame`; never render `app-widget-frame` in a remote because the host owns workspace, window, and preview frame variants. Standalone previews wrap content in `app-widget-preview-shell` from `remote-shell.ts`.
- When a second widget needs the same child component, promote it through `widget-kit-manager` instead of copying it or importing another widget.

## Federation and styles

- Generated `project.json` files use tags `scope:widgets`, `type:widget-remote`, one `project:<id>` and one `domain:<id>` backed by `configuration/projects/<project-id>.json`.
- Remotes may depend on `type:widget-lib` libraries such as `@widget-kit/*` and `@widget-frame/widget-frame` for content layout and the standalone preview shell.
- Remotes may depend on declared public `type:util` libraries across domains.
- Remotes never depend on another `type:widget-remote` or on `type:app`.
- Shared Angular and design system singletons come from `tools/module-federation/shared.ts`.
- Use that helper in new federation configs rather than hand-writing a shared map.
- Rspack federation overrides live in `tools/module-federation/rspack.ts`.
- Every remote rspack config uses `index: createFederatedIndexConfig()` so the standalone index does not execute the duplicate `styles.js` classic script.
- Keep the remote dev-server client disabled to avoid reload loops inside the host page.
- Read `tools/widget-plugin/docs/widget-library.md` when changing the generator itself.
- Read `configuration/docs/widget-onboarding.md` for the full onboarding checklist.
