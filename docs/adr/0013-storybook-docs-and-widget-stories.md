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
- Define theme, light and dark color scheme, and size toolbar globals in `libs/design-system/ui/.storybook/design-system-globals.ts`, register them through `globalTypes` and `initialGlobals` in `preview.ts`, and apply them through `DsDesignSystemService` inside the story application.
- Give every design system story meta a `parameters.docs.description.component` value with an opening description and the `### When to use`, `### When not to use`, `### How to use`, and `### Related` headings.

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
- Keep every widget story set on the frozen story names `ResizableWidgetFrame`, `WindowFrame`, `LoadingWorkspace`, `LoadingWindow`, `LoadingPreview`, `LoadingContent`, `MockData`, `ErrorWorkspace`, `ErrorWindow`, and `ContentError`, adding `LoadingAction` and `ActionError` where the widget has an in-flight action or failure path.
- Keep each widget's `storybook/<widget>.docs.ts` as the source of `DESIGN_SYSTEM_COMPONENTS` and `CUSTOM_COMPONENTS`, with `storybook/docs/design-system-components.docs.ts` and `custom-components.docs.ts` re-exporting those inventories. The design system inventory matches the component classes imported from `@design-system/*` under the widget's `src/`, and the custom inventory lists every `src/app/components/**` folder plus the root widget component.
- Keep each widget's `docs/<widget>.md` with the `## Features`, `## Design system components`, and `## Custom components` headings.

### Widget-kit component stories

- Every publicly exported Angular component from `libs/widget-kit/<domain>/src/index.ts` has a colocated `<component-file>.stories.ts` story file, with one story file allowed to cover multiple exported components when they share a source file.
- Widget-kit stories use `Widget Kit/<Domain>/<Component>` titles and set `parameters.docs.description.component` with the same `### When to use`, `### When not to use`, `### How to use`, and `### Related` headings used by design-system components.
- Widget-kit stories render the real component directly with `moduleMetadata`; they do not use `WidgetStoryHost`, widget frame helpers, widget metadata, `buildWidgetStoryDocs`, or widget docs inventories, because those are widget-remote concerns and would couple widget-kit packages to `widget-frame`.
- Widget-kit stories wire every output and handler to an `fn()` Actions spy, cover meaningful states and mobile viewports, and keep fixtures inline by default; shared fixtures, spies, providers, play helpers, and story-only harnesses live under `libs/widget-kit/<domain>/storybook/` outside `src`.
- Widget-kit runtime code under `libs/widget-kit/**/src/` never imports `@storybook/*` or `@workspace/storybook`, and package `tsconfig.lib.json` files exclude `*.stories.ts`.
- Chart stories follow `chart-manager` and chart instructions; grid cell renderer and overlay stories follow `ag-dev` and use a story-only AG Grid harness with only the required modules, Actions spies for `GridActionContext.onCellAction`, and console warnings treated as failures.

### Catalog overview pages

- Add unattached MDX docs pages under `libs/design-system/ui/storybook/pages/`: `introduction.mdx` with `<Meta title="Introduction" />` and one `<category>.mdx` with `<Meta title="<Category> Overview" />` for every top-level Storybook folder, keeping every overview page together at the top level of the sidebar instead of inside its category folder.
- Document the design system token model and rationale, the `ds-manager` contribution workflow, and the general contribution rules on `introduction.mdx`.
- Keep one page per top-level Storybook folder; group nested folders such as Widget Kit Chart, Chat and Grid, and the widget Core groups, under section headings inside the top-level overview page.
- Make every overview page a complete gallery with one `StoryCard` per docs entry in that folder, linking to `?path=/docs/<docs-id>`.
- Set `parameters.options.storySort` in `libs/design-system/ui/.storybook/preview.ts` so `Introduction` sorts first, the overview pages sort next as one area, and the category folders follow.
- Render live previews with the Storybook-only `StoryCard` block under `libs/design-system/ui/storybook/blocks/story-card.tsx`, using `Story` with `of`, the full story module as `meta`, `inline`, and `autoplay={false}`, and `AnchorMdx` for manager navigation.
- Use the `contained` iframe preview mode for stories whose surfaces portal to `document.body` or use fixed positioning, so overlay previews stay inside their cards.
- Mark the preview region `inert`, `aria-hidden`, and `pointer-events: none` so live component controls do not swallow card clicks or keyboard focus, and label the card link with the component title.
- Style the responsive card grid in `libs/design-system/ui/storybook/catalog.scss` with design system tokens and include the Storybook-only TSX block and matching `jsx: react-jsx` setting in `libs/design-system/ui/.storybook/tsconfig.json`.
- Extend `tools/storybook-docs` with catalog page coverage checks and extend `tests/storybook/storybook.spec.ts` for indexed overview entries, complete live gallery links, clean docs page rendering and card click-through navigation.

### Generator, guardrails, and documentation

- Scaffold `storybook/<widget>.stories.ts` with the required stories, `storybook/<widget>.docs.ts`, `storybook/mocks/`, `storybook/docs/`, `docs/<widget>.md`, and `storybook/tsconfig.json` in the widget generator and cover them in generator tests.
- Add static validation through `tools/storybook-docs/check-storybook-docs.mjs` and `npm run storybook:docs:check` for design system story docs headings, widget-kit component story coverage, titles, description headings and runtime Storybook import isolation, required widget story exports, widget docs inventories, and widget docs headings, with Node tests and fixtures.
- Document Storybook conventions in `docs/storybook.md`, `docs/loading-states.md`, `docs/design-system-development.md`, `.github/instructions/storybook-instructions.md`, and the `ds-manager`, `widget-kit-manager` and `widget-manager` skills.
- Extend `tests/storybook/storybook.spec.ts` for the indexed required widget stories per widget title, generated docs entries, the Grid Demo resizable widget frame story, the indexed `Window Frame` stories, and the Chart Demo and Core Doc Viewer dialog context stories.

## Alternatives considered

- **Install Compodoc and disable the docgen server** - rejected because `@storybook/angular-vite` 10.6 ignores the `compodoc` options by default, the in-process docgen server is the forward path, and the legacy Compodoc compatibility path is planned for removal.
- **Install `@storybook/addon-actions`** - rejected because Storybook 10 includes Actions in core and the published addon package is an empty stub.
- **Create a separate widget Storybook target** - rejected because it duplicates preview providers, config, build paths, deployment wiring, and docs discovery, and ADR 0006 already rejected parallel Storybook targets.
- **Place widget stories under `src/app` and exclude them from `tsconfig.app.json`** - rejected because widget-specific mocks and story dependencies would live beside production code; a dedicated `storybook/` folder keeps Storybook files and mocks outside the remote build.
- **Give every widget its own frame wrapper and host fixture** - rejected because shared helper code keeps frame sizing, host defaults, argument controls, and Actions wiring consistent across widgets.
- **Assemble widget docs, play waits, and interop stubs per widget** - rejected because repeated section builders, `fireEvent` helpers, and `InteropService` stubs drift; shared `@workspace/storybook` and `@interop/storybook` helpers keep docs structure, interactions, and messaging fixtures consistent.
- **Load widget remotes through Module Federation inside Storybook** - rejected because direct component imports exercise the same widget with less runtime complexity while root services stay in memory.
- **Generate screenshot thumbnails for catalog overview pages** - rejected because the capture pipeline and image assets drift from component changes and cannot follow the existing Theme, Color scheme and Size toolbar globals; live `Story` previews stay in sync with the stories.
- **Create separate unattached pages for every nested Storybook folder** - rejected for now because it adds sidebar entries for small subfolders; section headings inside each top-level overview page keep the page set aligned with the sidebar folders and can be split later if a group grows.

## Consequences

- Every Storybook story gets a generated Docs page unless opted out, and all existing docs pages must remain renderable when `@storybook/addon-docs` is enabled.
- Storybook builds now compile widget story files and their widget source, so widget story changes invalidate Storybook builds and static smoke tests.
- Widget remotes gain resizable frame stories, metadata-driven controls, and Actions logging without adding Storybook dependencies to their remote bundles.
- New widgets generated by `@workspace/widget-plugin` include the required story set, `storybook/<widget>.docs.ts`, `storybook/docs/` and `storybook/mocks/` folders, and `docs/<widget>.md` by default.
- Static Storybook checks fail before build when a design system story docs description, widget-kit component story coverage or metadata, widget story export, widget docs inventory, or widget docs heading drifts from the conventions.
- Existing widget remotes carry the full required story set and docs inventories, and future widgets keep them through the generator and check.
- Catalog overview pages live outside package `src` folders and stay out of package builds; adding or renaming a story file requires adding or updating its card in the matching folder overview, which `storybook:docs:check` enforces.
- The Storybook docs pages render live Angular stories in a responsive gallery, follow the global toolbar settings, and keep preview controls non-interactive so card navigation stays reliable.

## References

- [storybook-docs check](../../tools/storybook-docs/docs/check-storybook-docs.md)
- [storybook.md](../storybook.md)
- [loading-states.md](../loading-states.md)
- [design-system-development.md](../design-system-development.md)
- [widget-stories.md](../../.agents/skills/widget-manager/references/widget-stories.md)
- [component-stories.md](../../.agents/skills/widget-kit-manager/references/component-stories.md)
- [storybook-instructions.md](../../.github/instructions/storybook-instructions.md)
- [main.ts](../../libs/design-system/ui/.storybook/main.ts)
- [widget-story-host.ts](../../libs/widget-frame/storybook/widget-story-host.ts)
- [widget-story-docs.ts](../../libs/widget-frame/storybook/widget-story-docs.ts)
- [widget-story-interactions.ts](../../libs/widget-frame/storybook/widget-story-interactions.ts)
- [interop-fixture.ts](../../libs/interop/storybook/interop-fixture.ts)
- [grid-demo.stories.ts](../../apps/widgets/core/data-display/grid-demo/storybook/grid-demo.stories.ts)
- [story-card.tsx](../../libs/design-system/ui/storybook/blocks/story-card.tsx)
- [catalog.scss](../../libs/design-system/ui/storybook/catalog.scss)
- [components.mdx](../../libs/design-system/ui/storybook/pages/components.mdx)
- [check-catalog-pages.mjs](../../tools/storybook-docs/checks/check-catalog-pages.mjs)
- [ADR 0004](./0004-shared-widget-libraries-and-toolkits.md)
- [ADR 0006](./0006-showcase-shell-workbench-and-mobile.md)
