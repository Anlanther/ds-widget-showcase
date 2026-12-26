# ADR 0005: Widget Layout, Generator, Local Development, and Tests

## Status

Accepted

## Scope

- `widget`
- `widget-plugin`
- `local-widget-host`
- `ports`
- `projects`
- `tests`
- `tooling`
- `ci`

## Context

Widget remotes follow one folder, generator, port, and test convention so contributors and agents place files consistently and widget identity survives moves and ownership transfers.
Domains are ownership boundaries, while large domains need a browsing layer without becoming a permission or lifecycle axis.
Local development must serve many independent widget remotes through one browser-facing gateway without coupling dev server lifecycles.
Verification needs widget-local browser tests, showcase E2E flows, and CI suite selection driven by ownership records.

## Decision

### Widget paths and stable identity

- Place every widget remote at `apps/widgets/<domain>/<widget-group>/<widget>`, with the domain folder matching the widget's `domain:<id>` tag and `widget-group` registered in `configuration/domains/<domain>.json`.
- Treat the group as a stable business capability grouping, not a team, project, lifecycle status, or UI category, and allow only one grouping level under the domain.
- Keep the owning project in `configuration/projects/<project-id>.json` and ownership tags rather than in the path.
- Keep Nx names (`widgets-<name>`), federation containers, widget type IDs, dev server ports, build output paths (`dist/apps/widgets/<name>/browser`), placement IDs, and stored state stable through path moves and maintainer transfers.
- Derive widget paths from the registered project and group; never rename identity fields to follow paths.
- Expose `domainId`, `widgetGroupId`, and display `widgetGroupName` to the host through the data-only catalogue and local gateway inventory instead of adding grouping fields to compiled `WidgetMetadata`; group the widget picker by capability group and fall back to `metadata.category`.

### Widget remote folder layout

- Keep the main component at `src/app/<name>.{ts,html,scss}` exposed as `./Widget`, child components in `src/app/components/<child>/<child>.{ts,html,scss}`, models and constants in `src/app/models/` and `src/app/constants/`, and widget-local tests in `tests/`.
- When a widget needs substantial local state, create `src/app/state/` and keep its single state domain directly inside it with descriptive file names; add `state/<domain>/` only when one widget owns multiple independent state domains, and skip `state/` for simple widgets.
- Use `./` imports from the main component, `../../` from child components, and `../` from `src/app/state/`.
- Name the widget state service `<name>.store.ts`, keep imperative grid bindings in a companion binding service, and keep widget-local state provided by the widget component so each placement is isolated and resets on tab close or reload unless persisted.

### Generator

- Provide `@workspace/widget-plugin:widget-library` in `tools/widget-plugin`, requiring `--project <project-id>` and `--group <widget-group>` and validating both against configuration and the widget inventory.
- Scaffold the grouped remote with project config, federation config, Rspack config, remote entry, standalone preview, frame shell, component, models, constants, metadata expose, persisted-state scaffold, collapse bindings, README, and docs index.
- Use the widget name as folder and project suffix, strip a trailing `-widget`, assign the next free widget port, reject non-kebab-case names, existing directories, used ports, and duplicate IDs, and create a default experimental lifecycle record in `configuration/widgets/<widget-type>.json`.
- Do not edit host files from the generator; `local-widget-host:sync-manifest` and `projects:sync-codeowners` are explicit follow-up commands.
- Update the generator whenever layout or shared config conventions change.

### One validated widget inventory

- Use one validated inventory in `tools/projects/widget-inventory.mjs` reading `project.json`, `module-federation.config.ts`, `rspack.config.ts`, and widget metadata without executing remote code.
- Validate `project:<id>` and `domain:<id>` tag pairs, reject missing or duplicate ownership tags, unknown domains, unregistered groups, duplicate Nx project names, widget types, containers and ports, and require widget metadata `publishes` and `subscribes` entries to reference known interop wire values.
- Consume the same inventory from project checks, local widget host discovery and serving, port checks, and the generator.

### Local gateway and ports

- Keep `tools/local-widget-host` as one local gateway on port `4300` that re-discovers widgets on manifest and summary requests, includes only widgets whose dev server port is reachable, maps containers to `http://localhost:4300/widgets/<container>/remoteEntry.js`, proxies to internal dev servers, adds CORS headers, and returns clear `502` responses.
- Split local development into independent commands: `npx nx run showcase:local` (showcase on `4200` with `SHOWCASE_LOCAL_WIDGET_SERVER`), `npx nx run local-widget-host:serve` (gateway on `4300`), and `npx nx run local-widget-host:serve-widgets` (widget dev servers with `--excludeTaskDependencies`).
- Default `serve-widgets` to all discovered widgets, support `--widgets`, `--projects`, and the `LOCAL_WIDGETS`/`LOCAL_PROJECTS` environment variables, and run no gateway or showcase process so dev server restarts do not cancel other jobs.
- Forward only the fixed browser-facing ports in `.devcontainer/devcontainer.json` (`4200`, `4300`, `4400`, `4500`, `4600`), keep widget ports in `4201` to `4299` internal, and never add widget ports to `forwardPorts`.
- Generate widget entry pages with `<base href="./" />` so standalone previews work through the gateway path without extra forwarded ports.
- Generate `apps/showcase/public/module-federation.manifest.json` with `npx nx run local-widget-host:sync-manifest` from the inventory; treat it as a development preview artifact and fail `ports:check` when it is stale.
- Keep `ports:check` independent of `.devcontainer/devcontainer.json`, validating the port registry, inventory, manifest, and project config; keep devcontainer synchronization an optional local command.
- Keep CI workflows independent of developer-local devcontainer configuration, run deployment verification on the declared ARM64 Debian environment with normalized fonts, install `iproute2` for `stop:local`, and run `npm run stop:local` between sequential Playwright suites.

### Tests and suite ownership

- Group root Playwright specs under concern folders (`shell/`, `catalog/`, `compositions/`, `interop/`, `widgets/`, `examples/`, `visual/`, `release/`, `deployment/`, `storybook/`) and keep shared support in `tests/fixtures`, `tests/models`, `tests/pages`, `tests/pages/components`, and `tests/utils`.
- Move flows, locators, assertions, and layout probes into page objects and component page objects, keep one spec per feature, and keep one shared backend reset script at `tests/utils/reset-state.mjs`.
- Keep widget-local tests in `apps/widgets/<domain>/<widget-group>/<widget>/tests/` with an app-local `playwright.config.ts`, targeting the standalone preview through the gateway and run with `npx nx run widgets-<name>:e2e`; reserve root `tests/` for showcase-level E2E flows.
- Derive suite ownership and tiers from project records (`e2eSuites`), shared package records (`consumerSuites`), widget inventory, and widget `project.json` `e2e` targets, validating that every root spec belongs to a suite and that release evidence includes every `integration` suite.
- Resolve changed paths to suites and widget targets with `tools/test-plan/plan-e2e.mjs`; run static checks always, affected suites on pull requests and protected-branch pushes with a per-suite matrix and per-suite backend state, visual suites for visual or runtime changes and nightly, release suites for release changes and nightly, and fail closed to the full set for host, shared runtime, shared test infrastructure, or unknown paths.
- Support `run-all-e2e`, `skip-e2e`, manual suite selection, and local `npm run test:e2e:plan` and `npm run test:e2e:affected`.

## Alternatives considered

- **Keep flat widget paths or rely on search** - rejected because source ownership stays invisible and large domains become unnavigable.
- **Move build outputs or rename IDs with paths** - rejected because links, placements, and stored state must stay stable.
- **Group widgets by project, lifecycle, or UI category** - rejected because ownership can transfer and lifecycle or display metadata are mutable.
- **Allow arbitrary nesting or require `--domain`** - rejected because uncontrolled depth is unpredictable and the owning project supplies domain metadata.
- **Keep the main component under `src/app/components/`** - rejected because it conflates the entry component with child components.
- **Copy an existing widget or use the stock Angular schematic** - rejected because conventions drift and workspace-specific config would be missing.
- **Keep the all-in-one `showcase:local` command or a static manifest of all ports** - rejected because dev server restarts would cancel showcase and unstarted widgets would appear unavailable.
- **Forward the whole widget port range or keep generating forwarded ports** - rejected because `forwardPorts` has no range syntax and each widget would require a devcontainer rebuild.
- **Read `.devcontainer/devcontainer.json` in CI or check it in `ports:check`** - rejected because CI must be independent of developer-local configuration.
- **Keep all Playwright tests in root `tests/` or add a separate suite catalog** - rejected because widget tests belong to the widget app and ownership data already lives in project records.
- **Run the full E2E suite on every branch or only changed specs** - rejected because it pays full cost per branch or misses suite-level regression coverage.

## Consequences

- Domains remain ownership boundaries while large widget inventories stay navigable, and widget identity survives path moves and transfers.
- Adding or moving a widget requires registry-backed generation, `sync-manifest`, `sync-codeowners`, and `projects:check` instead of host file edits.
- Local development uses separate terminals for the gateway, showcase, and widget dev servers, and the showcase page reloads to pick up availability changes.
- Ports, discovery, and manifest validation share one inventory and cannot drift.
- Pull requests run only affected suites while nightly runs catch resolver gaps, and each matrix entry starts its own servers and backend state file.

## References

- [local-widget-host.md](../../tools/local-widget-host/docs/local-widget-host.md)
- [port-registry.md](../../tools/ports/docs/port-registry.md)
- [widget-library.md](../../tools/widget-plugin/docs/widget-library.md)
- [domain-ownership.md](../../configuration/docs/domain-ownership.md)
- [testing.md](../testing.md)
- [plan-e2e.md](../../tools/test-plan/docs/plan-e2e.md)
- [widget-manager skill](../../.agents/skills/widget-manager/SKILL.md)
- [widget-kit-manager skill](../../.agents/skills/widget-kit-manager/SKILL.md)
- `tools/projects/widget-inventory.mjs`
- `tools/local-widget-host/server.mjs`
- `tools/ports/check-ports.mjs`
- `playwright.config.ts`
- `.github/workflows/ci.yml`
