# ADR 0013: Storybook Docs and Widget Stories

## Status

Accepted

## Scope

- `storybook`
- `design-system`
- `widget`
- `widget-frame`
- `widget-kit`
- `showcase`

## Context

The workspace Storybook uses `@storybook/angular-vite` 10.6 with `addons: []` and `framework.options.compodoc: false`.
The Vite Angular framework extracts Angular metadata in-process through its default docgen server, so the stale `compodoc` option does nothing and Compodoc is not installed or run.
No docs addon was registered, so components and widgets had no generated docs pages, and global autodocs and Actions were not configured.
Widget remotes had no Storybook coverage because the shared catalog only discovered design-system, widget-kit, and widget-frame stories.

Widgets render through `app-widget-frame` with the single `host` input contract, and previewing them requires a mock host fixture plus a definite frame size.
Teams also need widget-specific mocks such as host presets, action spies, and service overrides without pulling Storybook dependencies into the production widget remote build.
A second Storybook target was already rejected in [ADR 0006](./0006-showcase-shell-workbench-and-mobile.md), so widget stories must join the existing shared catalog.

## Decision

### Docs addon, docgen, and Actions

- Register `@storybook/addon-docs` in `libs/design-system/ui/.storybook/main.ts` and enable `tags: ["autodocs"]` globally in `preview.ts`, with `!autodocs` as the opt-out.
- Rely on `@storybook/angular-vite` in-process Angular metadata extraction and remove the obsolete `compodoc: false` option.
- Do not install `@compodoc/compodoc`, generate `documentation.json`, call `setCompodocJson`, or disable the docgen server.
- Use the Actions support built into `storybook` core through `fn()` from `storybook/test` or `action()` from `storybook/actions`; do not add the empty `@storybook/addon-actions` package.
- Include the design-system base reset in `preview.scss` so widget stories match showcase and standalone previews.

### Shared catalog and widget story folders

- Keep the shared Storybook catalog and existing `design-system:storybook`, `build-storybook`, and `static-storybook` targets and `dist/storybook/design-system` output.
- Discover widget stories from `apps/widgets/**/storybook/**/*.@(mdx|stories.@(js|jsx|ts|tsx))` and include widget story files in the Storybook TypeScript config.
- Put each widget's Storybook stories, mocks, docs, and `storybook/tsconfig.json` under its `storybook/` folder outside `src/`, leaving the production remote build scoped to `src/**/*.ts`.
- Use `Widgets/<Domain>/<Group>/<Widget Name>` titles and derive default args and descriptions from widget metadata.

### Shared widget story helpers

- Add Storybook-only `WidgetStoryHost` and host fixture helpers in `libs/widget-frame/storybook/`, re-exported through `libs/widget-frame/storybook/index.ts` and exposed through the `@workspace/storybook` path alias so the helper stays outside the design-system UI dependency graph.
- `widget-story-docs.ts` provides `buildWidgetStoryDocs` and the doc content interfaces so widget `storybook/docs/` files declare only content and the builder derives the What it is section from widget metadata and renders the tables.
- `widget-story-interactions.ts` provides the shared `waitForTestId`, `clickTestId`, `fillInputTestId`, and `clickText` play helpers so widget play functions do not duplicate waits and `fireEvent` calls.
- `libs/interop/storybook/` provides `createInteropFixtureService` and `interopFixtureProvider` through `@interop/storybook` for messaging widget interop stubs, keeping the helper out of the published `@interop/interop` entry.
- Shared demo services export fixture factories such as `createMockDemoOrders()`, `createMockInstruments()`, and `createMockQuotes()` so widget story fixtures reuse service fixtures instead of copying them.
- Render widgets inside the host-owned `app-widget-frame` through `NgComponentOutlet` with only the content `WidgetHostInputs` contract, session-only IDs, optional `dialog.context`, and an `fn()` Actions spy for host intents.
- Provide pixel `frameWidth` and `frameHeight` controls, a CSS drag-resize handle, viewport clamping, independent `cols` and `rows` controls for the frame size readout, workspace, window, and preview variant coverage, and a `WindowFrame` story plus a `DialogContext` story for dialog-aware widgets.
- Keep widget-specific mocks such as host presets and action spies in each widget's `storybook/mocks/` folder, split by concept with an `index.ts` barrel, and keep widget documentation content in each widget's `storybook/docs/` folder, split by section with an `index.ts` composer.

### Generator and documentation

- Scaffold `storybook/<widget>.stories.ts`, `storybook/mocks/`, `storybook/docs/`, and `storybook/tsconfig.json` in the widget generator and cover them in generator tests.
- Document Storybook conventions in `docs/storybook.md`, `.github/instructions/storybook-instructions.md`, and the `widget-manager` skill.
- Extend `tests/storybook/storybook.spec.ts` for generated docs entries, the Core Grid resizable widget frame story, the indexed `Window Frame` stories, and the Core Chart and Core Doc Viewer dialog context stories.

## Alternatives considered

- **Install Compodoc and disable the docgen server** - rejected because `@storybook/angular-vite` 10.6 ignores the `compodoc` options by default, the in-process docgen server is the forward path, and the legacy Compodoc compatibility path is planned for removal.
- **Install `@storybook/addon-actions`** - rejected because Storybook 10 includes Actions in core and the published addon package is an empty stub.
- **Create a separate widget Storybook target** - rejected because it duplicates preview providers, config, build paths, deployment wiring, and docs discovery, and ADR 0006 already rejected parallel Storybook targets.
- **Place widget stories under `src/app` and exclude them from `tsconfig.app.json`** - rejected because widget-specific mocks and story dependencies would live beside production code; a dedicated `storybook/` folder keeps Storybook files and mocks outside the remote build.
- **Give every widget its own frame wrapper and host fixture** - rejected because shared helper code keeps frame sizing, host defaults, argument controls, and Actions wiring consistent across widgets.
- **Assemble widget docs, play waits, and interop stubs per widget** - rejected because repeated section builders, `fireEvent` helpers, and `InteropService` stubs drift; shared `@workspace/storybook` and `@interop/storybook` helpers keep docs structure, interactions, and messaging fixtures consistent.
- **Load widget remotes through Module Federation inside Storybook** - rejected because direct component imports exercise the same widget with less runtime complexity while root services stay in memory.

## Consequences

- Every Storybook story gets a generated Docs page unless opted out, and all existing docs pages must remain renderable when `@storybook/addon-docs` is enabled.
- Storybook builds now compile widget story files and their widget source, so widget story changes invalidate Storybook builds and static smoke tests.
- Widget remotes gain resizable frame stories, metadata-driven controls, and Actions logging without adding Storybook dependencies to their remote bundles.
- New widgets generated by `@workspace/widget-plugin` include a `storybook/` folder and story files by default.
- Existing widget remotes remain without stories until they are added following the Core Grid pattern.

## References

- [storybook.md](../storybook.md)
- [design-system-development.md](../design-system-development.md)
- [widget-stories.md](../../.agents/skills/widget-manager/references/widget-stories.md)
- [storybook-instructions.md](../../.github/instructions/storybook-instructions.md)
- [main.ts](../../libs/design-system/ui/.storybook/main.ts)
- [widget-story-host.ts](../../libs/widget-frame/storybook/widget-story-host.ts)
- [widget-story-docs.ts](../../libs/widget-frame/storybook/widget-story-docs.ts)
- [widget-story-interactions.ts](../../libs/widget-frame/storybook/widget-story-interactions.ts)
- [interop-fixture.ts](../../libs/interop/storybook/interop-fixture.ts)
- [core-grid.stories.ts](../../apps/widgets/core/data-display/core-grid/storybook/core-grid.stories.ts)
- [ADR 0004](./0004-shared-widget-libraries-and-toolkits.md)
- [ADR 0006](./0006-showcase-shell-workbench-and-mobile.md)
