# ADR 0007: Widget Remote Structure, Generator, and Tests

## Status

Accepted

The widget generator now also scaffolds a component-provided persisted state store and state model, constants, and parser per [ADR 0017](./0017-generic-widget-state-persistence.md); the folder layout, generator, and test placement decisions in this record remain in effect.
The flat `apps/widgets/<name>` path, host manifest update and showcase `implicitDependencies` decisions are superseded by [ADR 0025](./0025-domain-nested-widget-layout-and-stable-identity.md), which keeps the folder structure, generator requirement and test placement rules.

## Date

2026-12-20

## Scope

- `widget`
- `widget-plugin`
- `tests`
- `showcase`

## Context

Widget remotes are generated with the main component at `src/app/<name>.{ts,html,scss}` plus `src/app/models/` and `src/app/constants/`, child components belong in `src/app/components/`, and complex widgets own component-provided state services, grid binding companions, and pure state helpers.
Angular applications conventionally keep the root app component at the `src/app` level and use `src/app/components` for child components, but the widget generator and remotes previously placed the main widget component in `src/app/components/<name>.{ts,html,scss}` alongside nothing else, which made it harder to distinguish from reusable child components and discouraged composing widgets from multiple subcomponents.
When Core Grid introduced its state service, its files were placed under `src/app/state/core-grid/`, but that nested folder held a single widget state domain, so the extra `core-grid/` layer was redundant and would make simple widgets look more fragmented than necessary.
The team asked whether more state domains are expected and requested uniform folder rules for every widget remote so contributors and agents place new files consistently across simple widgets, widgets with one substantial local state domain, and future widgets with multiple independent state domains without turning every widget into a deep folder tree.
Creating a widget remote by hand requires many coordinated files including Nx project config, Rspack and Module Federation configs, remote entry, standalone preview, widget component, models, constants, metadata, manifest entry, devcontainer port forwarding, and showcase dependencies, and manual copies drift as widget conventions change, as seen when widgets moved from `src/lib` to `src/app` and when the `-widget` suffix was removed.
The root `tests/` Playwright suite covers showcase-level flows such as authentication, the apps directory, workspaces, host commands, notifications, visual baselines, and interactions between widgets, but the Core Grid spec also held two tests that navigated directly to the widget standalone remote preview and tested only widget-local editing and server paging, and the Showcase Console spec held one standalone remote preview test.
Those widget tests do not exercise the host, an app, a workspace, or a second widget, and the root Playwright config starts the local backend, showcase, and every widget dev server for them, so the team asked to reserve root `tests/` for E2E flows and keep widget tests inside the widget app instead.

## Decision

### Widget remote folder layout

Every widget remote under `apps/widgets/<name>/src/app/` follows this layout:

- The main component sits at `src/app/<name>.{ts,html,scss}` and is exposed as `./Widget`; `src/widget.ts` imports it from `./app/<name>` and `src/remote/remote-shell.ts` imports it from `../app/<name>`.
- Widget-local child components live in `src/app/components/<child>/<child>.{ts,html,scss}`; never place child component files next to the main component or import child components from another widget.
- When a widget needs substantial local state, create `src/app/state/` and keep that single widget state domain directly inside it; name the widget state service `<name>.store.ts` and keep companion binding services and pure state helpers in the same folder with descriptive names such as `<name>-grid-session.ts` or `<domain>-query.mapper.ts`.
- Do not add a nested `state/<widget-name>/` or `state/<domain>/` folder for one store, and create a `state/<domain>/` subfolder only when a single widget owns multiple independent state domains.
- Simple widgets keep component-local state in the component and do not create an empty `state/` folder.
- Keep widget state interfaces, defaults, and type guards in `src/app/models/` and `src/app/constants/`, one concept or concern per file.
- From the main component in `src/app/`, use `./models/...`, `./constants/...`, and `./state/...`; from child components in `src/app/components/<child>/`, use `../../models/...`, `../../constants/...`, and `../../state/...`; from files in `src/app/state/`, use `../models/...` and `../constants/...`.
- Keep widget-local Playwright tests in `apps/widgets/<name>/tests/` with an app-local `playwright.config.ts`.
- Encode these rules in the `widget-manager` and `state-management` skills so new files and generators follow the same layout.

### Widget remote generator

- Provide a local Nx plugin in `tools/widget-plugin` with the generator `@workspace/widget-plugin:widget-library`.
- The generator scaffolds `apps/widgets/<name>` with project config, federation config, Rspack config, remote entry, standalone preview, component, models, constants, metadata expose, README, and docs index.
- It updates the showcase manifest, adds showcase `implicitDependencies`, and enables `@nx/rspack/plugin` in `nx.json` when missing, and it no longer edits CI project lists because CI runs all projects by default.
- It uses the widget name as folder and project suffix, strips a trailing `-widget`, assigns the next free port by default, and rejects non-kebab-case names, existing directories, and used ports.
- Widgets are application remotes loaded through Module Federation, so the generator does not add `tsconfig.base.json` aliases.
- The generator does not add widget ports to devcontainer `forwardPorts`; fixed browser-facing ports and internal widget ports follow [ADR 0008](./0008-local-widget-development-and-ports.md).
- Generator templates generate `app-widget-frame` shells per [ADR 0006](./0006-shared-widget-libraries-and-grid-toolkit.md), configure the Sass include path and base reset per [ADR 0002](./0002-design-system-packages-tokens-and-styling.md), and generate minimal component SCSS.
- The generator must be updated whenever widget layout or shared config conventions change, and widget follow-up work is limited to optional seeded workspace entries and documentation updates.

### Widget-local tests

- Keep widget-local tests with the widget remote and keep showcase-level E2E flows in the root `tests/` folder.
- Root `tests/` holds showcase-level E2E tests only: cross-widget messaging, host commands, apps and workspaces, backend-backed host state, navigation, notifications, visual baselines, and flows that combine multiple widgets or the host with widgets.
- Put widget-local tests under `apps/widgets/<name>/tests/`, such as standalone preview rendering, local editing, local validation, server paging, theming, and AG Grid diagnostics.
- Each widget with tests has an app-local `apps/widgets/<name>/playwright.config.ts` whose `testDir` is `./tests`, which starts only the local widget gateway and that widget dev server and targets the standalone preview through `http://localhost:4300/widgets/<container>/`.
- Add an `e2e` target to the widget `project.json` that runs the widget Playwright config, so widget tests run with `npx nx run widgets-<name>:e2e`, while the root `playwright.config.ts` continues to run only `./tests` and starts the host stack for workspace E2E flows.
- Keep editing, validation, bulk save, server paging, and AG Grid diagnostics tests for Core Grid in `apps/widgets/core/data-display/core-grid/tests/core-grid.spec.ts`, and keep Orders app opening, per-placement persistence, action broadcast to the message logger, widget removal, and grid-state pruning in `tests/widgets/core-grid.spec.ts`.
- Keep the standalone disconnected-preview test for Showcase Console in `apps/widgets/core/diagnostics/showcase-console/tests/showcase-console.spec.ts`, and keep host command, app and workspace navigation, and notification flows in `tests/widgets/showcase-console.spec.ts`.
- Encode the test placement rule in the `widget-manager` skill and widget-specific docs.

## Alternatives considered

- **Nest every widget's state under `state/<widget-name>/`** - rejected because a widget remote is already the state domain boundary, so repeating the widget name under `state/` adds depth without adding ownership clarity.
- **Copy showcase feature state folders by default** - rejected because showcase features can contain several independent state domains, while most widget remotes have one widget-level state domain; keep the domain subfolder rule for cases that actually have multiple domains.
- **Flatten all widget files into `src/app/`** - rejected because component, state, model, and constant files become hard to scan as a widget grows, and it contradicts the existing `components/`, `models/`, and `constants/` conventions.
- **Create `state/` for every widget** - rejected because simple widgets keep state in component signals and should not be forced into an empty state folder.
- **Keep the main component in `src/app/components/`** - rejected because it conflates the widget entry component with child components and differs from the standard Angular app layout.
- **Keep a flat `src/app/` folder with no `components/` folder** - rejected because child components need a clear home that signals composability and matches the promotion rules in [ADR 0006](./0006-shared-widget-libraries-and-grid-toolkit.md).
- **Rename `components/` to `subcomponents/`** - rejected because `components/` is the established Angular and workspace convention, and the main component's location already distinguishes it.
- **Copy an existing widget directory manually** - rejected because conventions drift and coordinated config edits are easy to miss.
- **Use the stock Angular remote schematic** - rejected because it lacks workspace-specific conventions such as metadata exposes, shared config helpers, manifest updates, and devcontainer ports.
- **Use a plain shell template script outside Nx** - rejected because an Nx generator integrates with workspace config updates and generator options.
- **Generate a widget library and add it as a remote separately** - rejected because widgets are application remotes and should not be published package libraries.
- **Keep per-widget CI list edits in the generator** - rejected after CI moved to running all projects through `run-many`.
- **Keep all Playwright tests in root `tests/`** - rejected because widget-local tests are mixed with showcase E2E flows, require the full host and all remotes, and blur ownership between a widget remote and the showcase application.
- **Use unit tests inside widget `src/app/`** - rejected because the workspace has no unit test runner configured and these widget behaviours need a real browser for AG Grid layout, editing, pagination, and console diagnostics.
- **Put widget tests in a shared root folder per widget** - rejected because the tests belong to the widget remote and should move, build, and run with the widget app rather than the showcase host.

## Consequences

### Positive

- Widget remotes have a predictable, shallow layout that scales from simple components to complex stateful widgets, and agents and contributors can place files and resolve relative imports without guessing whether a nested container folder is expected.
- The main widget component sits where Angular developers expect an app component and is easy to spot in a remote, while `src/app/components/` has a clear purpose as the home for child components.
- New widget remotes follow current conventions with one command, and port assignment stays consistent with the manifest and the internal port rules.
- Root `tests/` stays focused on E2E scenarios that involve the host, apps, workspaces, or widget-to-widget behaviour, while widget tests are owned by their widget app, run with only the gateway and selected widget dev server, and use `npx nx run widgets-<name>:e2e`.

### Negative

- Existing widget remotes, their docs, the widget generator templates, and related skills change import paths and documented locations.
- The generator must be updated whenever widget layout or shared config conventions change, and widgets still need optional seeded workspace entries and documentation updates after generation.
- The generator leaves `tsconfig.base.json` untouched, so third-party tooling that expects aliases for widget applications does not get them.
- Test names can be simpler and self-contained within each widget app without depending on root fixtures or page objects, while root E2E coverage still verifies Core Grid and Showcase Console placement and interaction through showcase.

### Neutral

- Core Grid state files live at `src/app/state/core-grid.store.ts`, `src/app/state/core-grid-grid-session.ts`, and `src/app/state/order-query.mapper.ts`.
- Future widgets with multiple independent state domains can introduce `state/<domain>/` while keeping the rest of the layout unchanged.
- The `widget-manager`, `widget-kit-manager`, and `state-management` skills describe the app-root main component, the child-component-only `components/` folder, the state folder rules, and the test placement rules.

## References

- [widget-library.md](../../tools/widget-plugin/docs/widget-library.md)
- [widget-manager skill](../../.agents/skills/widget-manager/SKILL.md)
- [widget-kit-manager skill](../../.agents/skills/widget-kit-manager/SKILL.md)
- [state-management skill](../../.agents/skills/state-management/SKILL.md)
- [Core Grid widget docs](../../apps/widgets/core/data-display/core-grid/docs/core-grid.md)
- [playwright.config.ts](../../playwright.config.ts)
- [Core Grid widget tests](../../apps/widgets/core/data-display/core-grid/tests/core-grid.spec.ts)
- [Core Grid workspace E2E tests](../../tests/widgets/core-grid.spec.ts)
- [Showcase Console widget tests](../../apps/widgets/core/diagnostics/showcase-console/tests/showcase-console.spec.ts)
- `tools/widget-plugin`
- [ADR 0002: Design System Packages, Tokens, Styling, and Release](./0002-design-system-packages-tokens-and-styling.md)
- [ADR 0006: Shared Widget Libraries and Grid Toolkit](./0006-shared-widget-libraries-and-grid-toolkit.md)
- [ADR 0008: Local Widget Development and Ports](./0008-local-widget-development-and-ports.md)
- [ADR 0010: State Management, Persistence, and Debugging](./0010-state-management-persistence-and-debugging.md)
