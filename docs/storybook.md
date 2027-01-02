# Storybook

The workspace uses one shared Storybook catalog for design-system components, shared widget libraries, the widget frame, and widget remotes.
The catalog configuration lives in `libs/design-system/ui/.storybook` and serves on port `4500` through `design-system:storybook`.
The static build target `design-system:build-storybook` writes to `dist/storybook/design-system`, and `static-storybook` serves that output locally.

## Addons and component documentation

Storybook uses `@storybook/angular-vite` with `@storybook/addon-docs` registered in `libs/design-system/ui/.storybook/main.ts`.
`@storybook/angular-vite` extracts Angular component metadata in-process through its default docgen server, so `@storybook/addon-docs` generates controls, props tables, and docs pages without Compodoc.
Do not install `@compodoc/compodoc`, generate `documentation.json`, call `setCompodocJson`, or configure the deprecated `compodoc` and `compodocArgs` framework options.
Do not disable `features.experimentalDocgenServer` to use Compodoc; that path is a migration aid and is not supported for new work.

`libs/design-system/ui/.storybook/preview.ts` enables `tags: ["autodocs"]` globally, so every story file gets a generated Docs page.
Opt a specific story file or story out with `tags: ["!autodocs"]` when a generated docs page adds no value.
Set `parameters.docs.description.component` from widget metadata or concise component JSDoc so the docs page has a useful description.
Storybook renders the story title as the docs page heading, so never start `parameters.docs.description.component` with a level-1 heading such as `# Core Filter`; start descriptions at a section heading or plain text instead.
Design system story descriptions open with a short sentence describing the component and include the `### When to use`, `### When not to use`, `### How to use`, and `### Related` headings.
Widget-kit component story descriptions use the same headings contract.
`npm run storybook:docs:check` enforces those headings on every design system and widget-kit component story meta.

Storybook 10 includes Actions in its core package.
Wire host actions, callbacks, and other handlers with `fn()` from `storybook/test` or `action()` from `storybook/actions` so calls appear in the Actions panel.
Do not install `@storybook/addon-actions`; the published package is an empty stub and actions require no addon registration.

## Global toolbar controls

`libs/design-system/ui/.storybook/design-system-globals.ts` defines three Storybook toolbar globals that apply to every story and docs page:

- Theme: every token library in `DS_THEMES` (`indigo-slate`, `ember-clay`, `teal-pine`).
- Color scheme: `light` or `dark`.
- Size: the design system size scale `sm`, `md`, or `lg` with labels from `DS_DENSITY_SIZE_LABELS`.

`preview.ts` registers the toolbar through `globalTypes`, sets defaults through `initialGlobals`, and wraps every story with `sb-design-system-globals`, a `display: contents` component that injects `DsDesignSystemService` and calls `setTheme`, `setColorScheme`, and `setDensity` from a signal effect.
Applying the globals through the service, rather than writing `data-ds-*` attributes directly, keeps widget AG Grid and chart themes that read `designSystem.density()` in sync with the toolbar.
The global names are `designSystemTheme`, `designSystemColorScheme`, and `designSystemSize`, so story iframes and docs pages can preselect them, for example `iframe.html?id=components-button--primary&globals=designSystemTheme:ember-clay%3BdesignSystemColorScheme:dark%3BdesignSystemSize:lg`.

Components that expose a density `size` input inherit the global size when `size` is unset.
Story default args never pin `size`, and story `size` controls include an `inherit` option mapped to `undefined`, so the toolbar controls sizing unless a story intentionally picks a size.
Dedicated size stories keep an explicit `args: { size: "sm" }` or `args: { size: "lg" }` to show an override of the global size.

## Catalog discovery and preview setup

`libs/design-system/ui/.storybook/main.ts` discovers stories from:

- `libs/design-system/**/*.@(mdx|stories.@(js|jsx|ts|tsx))`
- `libs/widget-kit/**/*.@(mdx|stories.@(js|jsx|ts|tsx))`
- `libs/widget-frame/**/*.@(mdx|stories.@(js|jsx|ts|tsx))`
- `apps/widgets/**/storybook/**/*.@(mdx|stories.@(js|jsx|ts|tsx))`
- `apps/showcase/src/**/*.@(mdx|stories.@(js|jsx|ts|tsx))`

`libs/design-system/ui/.storybook/tsconfig.json` includes the matching TypeScript files, including catalog page blocks under `storybook/`, widget story files, mocks, and docs under `storybook/` and widget-kit shared `storybook/` helper files.
The Sass include path `libs/design-system/styles/scss` is configured on the `storybook` and `build-storybook` targets, and `preview.scss` includes the shared `ds.base-reset` alongside the Storybook body styles.
The preview registers `provideDesignSystem({ density: "md" })`, the global theme, color scheme, and size toolbar controls, and mobile viewport presets for checking compact layouts.
Widget stories need no backend or Module Federation loader: import the widget component directly, let root-provided services such as `CoreDemoService`, `InteropService`, `HostCommandService`, and `WidgetStateService` run in memory, and remember that `WidgetStateService` is session-only without a host persistence handler.
Use `applicationConfig` in a story when a widget needs a provider override or a widget-specific mock service.

## Story conventions

Design-system, widget-kit, and widget-frame stories live beside their components as `*.stories.ts`.
Widget remote Storybook files live under `apps/widgets/<domain>/<widget-group>/<widget>/storybook/`:

```text
apps/widgets/<domain>/<widget-group>/<widget>/
  storybook/
    <widget>.stories.ts
    <widget>.docs.ts
    tsconfig.json
    docs/
      index.ts
      features.docs.ts
      design-system-components.docs.ts
      custom-components.docs.ts
      host-contract.docs.ts
      story-guide.docs.ts
    mocks/
      index.ts
      story-args.mocks.ts
      spies.mocks.ts
      fixtures.mocks.ts
      providers.mocks.ts
      play.mocks.ts
```

Keep widget-specific story mocks split by concept under `storybook/mocks/` and import them through `storybook/mocks/index.ts`, not from `src/`.
Split stories arguments and presets into `story-args.mocks.ts`, Actions spies into `spies.mocks.ts`, fixture data into `fixtures.mocks.ts`, service providers and deferred or failing overrides into `providers.mocks.ts`, and play helpers into `play.mocks.ts` when the widget needs them.
Keep widget documentation markdown split by section under `storybook/docs/` and import the composed markdown through `storybook/docs` for `parameters.docs.description.component`.
Split docs content into `features.docs.ts`, `design-system-components.docs.ts`, `custom-components.docs.ts`, `host-contract.docs.ts`, and `story-guide.docs.ts` files, and compose them in `storybook/docs/index.ts` with `buildWidgetStoryDocs` from `@workspace/storybook`.
Each widget's `storybook/<widget>.docs.ts` declares `DESIGN_SYSTEM_COMPONENTS` and `CUSTOM_COMPONENTS`; `design-system-components.docs.ts` and `custom-components.docs.ts` re-export those inventories for the docs section layout.
`DESIGN_SYSTEM_COMPONENTS` matches the `@design-system/*` component classes imported under the widget's `src/`, and `CUSTOM_COMPONENTS` lists every folder under `src/app/components/**` plus the root `src/app/<widget>.ts` component.
Each widget `docs/<widget>.md` keeps the `## Features`, `## Design system components`, and `## Custom components` headings.
`buildWidgetStoryDocs` derives the What it is section from widget metadata and renders the component and story tables, so widget docs section files only declare structured content and import the doc interfaces `DesignSystemComponentDoc`, `CustomComponentDoc`, and `StoryGuideEntry` from `@workspace/storybook`.
Widget application `tsconfig.app.json` includes only `src/**/*.ts`, so the `storybook/` folder stays out of the production remote build.
Each widget's `storybook/tsconfig.json` extends `../tsconfig.app.json` and includes `./**/*.ts` plus `../src/**/*.ts` so editors and typechecking cover stories, mocks, and docs.
When a new story root lives outside the existing discovery globs, update both `libs/design-system/ui/.storybook/main.ts` and `libs/design-system/ui/.storybook/tsconfig.json`.

Use these title conventions:

- Design-system stories use their existing category titles such as `Components/Button`, `Forms/Input`, or `Data/Paginator`.
- Widget-kit stories use `Widget Kit/<Domain>/<Component>`.
- Widget-frame stories use `Widget Frame/Widget Frame`.
- Widget remote stories use `Widgets/<Domain>/<Group>/<Widget Name>`, for example `Widgets/Core/Data Display/Grid Demo`.
- Showcase component stories use `Showcase/<Feature>/<Component Name>`, for example `Showcase/Apps/App Card` or `Showcase/Workbench/Workspace Sidebar`.

Add concise JSDoc to component and widget inputs that need descriptions in generated docs.
Cover key states and variants, and include a mobile viewport story when the component or widget has compact behavior.
Stories that open a modal overlay, such as `ds-dialog` or `ds-bottom-sheet`, set `parameters.docs.story` to `{ inline: false, height }` so the docs page renders each story in an isolated iframe and the overlay stays inside its preview area instead of stacking over the docs.

## Catalog overview pages

The shared catalog includes unattached MDX docs pages under `libs/design-system/ui/storybook/pages/`.
`introduction.mdx` sets `<Meta title="Introduction" />`, links to every category overview page, and documents how the design system tokens work, how `ds-manager` guides contributions, and the contribution rules.
Each top-level Storybook folder has an overview page whose `<Meta title>` is `<Category> Overview`, for example `Data Overview`, `Widget Kit Overview`, and `Widgets Overview`.
All overview pages sit together at the top level of the sidebar instead of inside their category folders, and each keeps its `<category>-overview--docs` id.
The overview pages are `components.mdx`, `data.mdx`, `disclosure.mdx`, `forms.mdx`, `layout.mdx`, `overlays.mdx`, `pickers.mdx`, `tree.mdx`, `widget-frame.mdx`, `widget-kit.mdx`, and `widgets.mdx`.

`libs/design-system/ui/.storybook/preview.ts` sets `parameters.options.storySort` so `Introduction` sorts first, the overview pages sort next as one area, and the category folders follow.
`libs/design-system/ui/storybook/catalog.scss` styles the responsive overview card grid and is included from `preview.scss` with design-system tokens.
`libs/design-system/ui/storybook/blocks/story-card.tsx` is the Storybook-only card block, included through `libs/design-system/ui/.storybook/tsconfig.json` with `jsx: react-jsx`.

Every overview page is a gallery with one `StoryCard` per docs entry in that category; `Widget Kit Overview` and `Widgets Overview` group their cards under section headings for nested folders instead of adding nested pages.
Each card renders a live preview through Storybook's `Story` block with `of`, the full story module as `meta`, `inline`, and `autoplay={false}`; the card uses `AnchorMdx` with `?path=/docs/<docs-id>` so left clicks navigate through the Storybook manager.
The preview region is `inert`, `aria-hidden`, and `pointer-events: none` so component controls never swallow card clicks or keyboard focus, and the component title is the link label.
Use `contained` on `StoryCard` for stories whose surfaces portal to `document.body` or use fixed positioning, such as dialogs, bottom sheets, menus, popovers and snackbars, so the live story renders in a contained Storybook iframe instead of covering the docs page.
Prefer one lightweight representative story per card, such as a default, primary or `MockData` export, and avoid loading, error, timer-driven and play-function-heavy stories.
Do not use screenshots for overview previews; live previews stay in sync with components and follow the Theme, Color scheme and Size toolbar globals.

Add a card to the matching folder overview whenever a story file is added, renamed, or removed.
`npm run storybook:docs:check` validates the introduction page, every top-level folder overview page, their `<Category> Overview` meta titles, and complete one-to-one docs links without duplicates or out-of-folder links.
`tests/storybook/storybook.spec.ts` verifies the overview entries are indexed, each overview page renders its live gallery with complete links and no page or console errors, and a card click navigates to the dedicated docs page.

## Widget-kit component stories

Every publicly exported Angular component from `libs/widget-kit/<domain>/src/index.ts` has a colocated `<component-file>.stories.ts` beside its component source file.
A source file that exports multiple components, such as `libs/widget-kit/grid/src/lib/cells/status-cell.ts`, uses one story file that covers every exported component in that file.
Widget-kit stories use `Widget Kit/<Domain>/<Component>` titles and `parameters.docs.description.component` with a short description followed by the `### When to use`, `### When not to use`, `### How to use`, and `### Related` headings.
Widget-kit stories render the real component directly with `moduleMetadata`, using a story-only harness under `storybook/harnesses/` only where framework integration requires it; they do not use `WidgetStoryHost`, widget frame helpers, widget metadata, or `buildWidgetStoryDocs`.
Story default args leave `size` unset where a component exposes a `size` input, matching the design-system `inherit` control pattern.
Wire every output and handler to an `fn()` Actions spy from `storybook/test`.
Cover the default state, meaningful input variants, applicable loading, empty, error, streaming, interrupted, or failure states, edge cases, and a mobile viewport story when compact or touch behavior exists.
Keep story fixtures inline by default.
When fixtures, spies, providers, play helpers, or harnesses are shared across stories in one package, place them under `libs/widget-kit/<domain>/storybook/` outside `src`, split mocks by concept with `storybook/mocks/index.ts` as the import surface, and keep story-only harnesses under `storybook/harnesses/`.
Widget-kit runtime code under `libs/widget-kit/**/src/` never imports `@storybook/*` or `@workspace/storybook`, and package `tsconfig.lib.json` files exclude `*.stories.ts` so story files stay out of library builds.
Chart stories follow `chart-manager` and `libs/widget-kit/chart/docs/charts.md` and verify theme, density, credits, loading, and no-data behavior with no Highcharts console errors or warnings.
Grid cell renderer and overlay stories use a story-only AG Grid harness with only the required modules, wire `GridActionContext.onCellAction` to an Actions spy, and treat AG Grid console errors and warnings as failures.
`npm run storybook:docs:check` validates widget-kit component story coverage, titles, description headings, and runtime Storybook import isolation.

## Showcase component stories

Every showcase `@Component` under `apps/showcase/src/app/**` has a colocated `<component>.stories.ts` file that renders the real component and covers its key states and outputs.
`apps/showcase/tsconfig.app.json` excludes `src/**/*.stories.ts`, so stories stay out of the production build, and `libs/design-system/ui/.storybook` discovers them through its `main.ts` glob and `tsconfig.json` includes.

Story-only fixtures, provider stubs, spies, and play helpers live under `apps/showcase/storybook/`, outside `src/`, and are exposed through the `@showcase/storybook` path alias.
The shared root re-exports `@workspace/storybook` interaction helpers and exports typed fixture factories per feature, along with signal-backed provider stubs for the showcase stores and services that components inject.
Never import `@showcase/storybook` or `@storybook/*` from runtime showcase code; only `*.stories.ts` files may use story-only helpers.

A showcase story meta sets `parameters.docs.description.component` with the same `### When to use`, `### When not to use`, `### How to use`, and `### Related` headings as design system stories, exports `Default` and `MobileViewport`, and dialog components export `Closed` and `Open` as well.
Wire component `output()` handlers to `fn()` spies from `apps/showcase/storybook/spies/` so interactions appear in the Actions panel, and provide fixture-backed stubs through `applicationConfig` so stories never call the backend or Module Federation.
Provide routing to showcase stories through `routerStoryProviders()` from `@showcase/storybook`; never call `provideRouter([])`, because Angular's initial navigation matches the Storybook iframe URL and logs `NG04002`.

### Component story exemptions

Some components cannot usefully render in isolation.
A project may exempt a component in `tools/storybook-docs/rules/component-story-exemptions.mjs`, keyed by Nx project name (currently only `showcase`), with a closed category, a reason, a coverage reference, and an owning skill.
Eligible categories are `root-bootstrap` for root and route shells that only wire providers and routing, `route-wrapper` for thin pages over storied components, and `integration-only` for flows that only make sense against real router, auth, or backend integration.
Presentational components, cards, dialogs, panels, toolbars, menus, grids, and anything with inputs or outputs testable through fixtures are not eligible, and exemptions are expected to shrink as components gain storyable UI.
The current showcase exemptions are `app.ts`, `shell.ts`, and `apps-page.ts`; stale or malformed entries fail `npm run storybook:docs:check`.

## Widget stories

`libs/widget-frame/storybook/` is the shared Storybook-only helper library, imported through the `@workspace/storybook` path alias and re-exported from `libs/widget-frame/storybook/index.ts`.
`widget-story-host.ts` renders widgets in the host frame, `widget-story-docs.ts` builds widget documentation markdown, and `widget-story-interactions.ts` provides shared play helpers.
`WidgetStoryHost` simulates the host-owned frame by rendering `app-widget-frame` with `data-test="wframe-root"` around widget content in `workspace`, `window`, and `preview` variants.
It provides:

- `WidgetStoryHost`: renders the host-owned `app-widget-frame` in a resizable frame container and passes the widget class through `NgComponentOutlet` with only the content `host` input.
- `createWidgetStoryHostArgs(metadata, overrides)`: builds default frame story args from `WidgetMetadata`, including title, description, icon, iconTone, tags, default cols, default rows, and `hideHeader` and `transparentBackground` from `metadata.frame` merged with `DEFAULT_WIDGET_FRAME_CONFIG`. `variant` defaults to `workspace`.
- `createWidgetStoryHostInputs(metadata, args, options)`: builds only the content `WidgetHostInputs` contract with session-only storybook IDs, an optional `dialog.context` from `dialogContext`, and an Actions spy for `onAction`. Frame chrome fields are never sent to widget content.
- `widgetStoryArgTypes`: controls for frame size, variant, chrome, frame config, window controls, loading and error state, dialog context, and host inputs, with the raw `host` input hidden.
- `buildWidgetStoryDocs(content)`: composes the What it is, Features, Design system components, Custom components, Host contract, and Story guide sections from widget metadata and the content files in `storybook/docs/`.
- `waitForTestId`, `clickTestId`, `fillInputTestId`, and `clickText`: shared play helpers that wait for a `data-test` host or text and fire Storybook test events, with `requireEnabled` support for buttons that enable after input.

`libs/interop/storybook/` provides the Storybook-only `createInteropFixtureService` and `interopFixtureProvider` helpers through `@interop/storybook`.
They build an `InteropService` stub from fixture messages, an optional delivery flag, a pending publish switch, and subscribe and publish spy callbacks.
Messaging widgets use it for fixture, pending, and failing interop providers instead of repeating the stub.
Fixture data for shared demo services comes from their public fixture factories, such as `createMockDemoOrders()` from `@core-demo-service/core-demo-service` and `createMockInstruments()` and `createMockQuotes()` from `@instrument-service/instrument-service`, so widget story fixtures stay aligned with the service fixtures.

The resizable frame container uses pixel `frameWidth` and `frameHeight` inputs, clamps to the viewport with `max-width: 100%`, and exposes a CSS drag-resize handle.
`cols` and `rows` control the frame header size readout independently of the pixel box size.
The default `onAction` spy is an `fn()` mock named `<widget-type>.host.onAction`, so widget content host intents such as `notify` appear in the Actions panel.
Pass a widget-specific spy from `storybook/mocks/spies.mocks.ts` when a play function needs to assert host actions.

A typical widget story renders the real widget inside the helper:

```ts
render: (args) => ({
    props: {
        component: GridDemo,
        host: createWidgetStoryHostInputs(
            GRID_DEMO_WIDGET_METADATA,
            args,
            { onAction: gridDemoHostAction },
        ),
        frame: args,
        frameWidth: args.frameWidth,
        frameHeight: args.frameHeight,
    },
    template: `
        <sb-widget-story-host
            [component]="component"
            [host]="host"
            [frame]="frame"
            [width]="frameWidth"
            [height]="frameHeight"
        />
    `,
}),
```

Start every widget story set with a resizable widget frame story and add a `WindowFrame` story using `variant: "window"`, `movable: true`, `canMaximize: true`, `canClose: true`, `collapsible: false`, and `manageable: false`, plus compact, collapsed, manageable, and mobile viewport stories where those states are meaningful.
Add the required loading, mock data, and error stories: `LoadingWorkspace`, `LoadingWindow`, `LoadingPreview`, `LoadingContent`, and `LoadingAction` where the widget has an in-flight action, `MockData` with fixture data and Actions spies, `ErrorWorkspace` and `ErrorWindow` with `showRetry`, and `ContentError`, plus `ActionError` where the widget has a failure path.
`npm run storybook:docs:check` validates that every widget story file exports `ResizableWidgetFrame`, `WindowFrame`, `LoadingWorkspace`, `LoadingWindow`, `LoadingPreview`, `LoadingContent`, `MockData`, `ErrorWorkspace`, `ErrorWindow`, and `ContentError`, and that the widget docs files and headings match the storybook inventory.
Dialog-aware widgets add a `DialogContext` story using `variant: "window"` and seeded identifiers in `dialogContext` so widget content receives `dialog.context`.
Per-widget stories focus on content, metadata frame defaults, sizing, and dialog context; exhaustive frame chrome behavior stays in `widget-frame.stories.ts`.
Every existing widget remote keeps this story set, its `storybook/mocks/` and `storybook/docs/` folders, and its `storybook/tsconfig.json` under its own `storybook/` folder.
Do not duplicate behavior assertions from widget-local or showcase Playwright suites in stories; use the stories for visual inspection, docs, and Actions.

See [widget-stories.md](../.agents/skills/widget-manager/references/widget-stories.md) for the widget story recipe and [grid-demo.md](../apps/widgets/core/data-display/grid-demo/docs/grid-demo.md) for the Grid Demo story set.

## Validation

Start the catalog with `npx nx run design-system:storybook` and verify stories, docs pages, controls, Actions, and a clean console.
Build and smoke-test the static catalog with:

```sh
npx nx run design-system:build-storybook
npm run test:deploy-storybook
```

Run affected project checks when stories or Storybook configuration change:

```sh
npx nx run-many -t lint -p design-system,widgets-<widget-name> --skip-nx-cache
npx nx run-many -t build -p design-system,widgets-<widget-name> --skip-nx-cache
npx nx run-many -t lint -p widget-kit-chat,widget-kit-chart,widget-kit-grid,design-system --skip-nx-cache
npx nx run-many -t build -p widget-kit-chat,widget-kit-chart,widget-kit-grid,design-system --skip-nx-cache
npm run storybook:docs:check
npm run test:tools
npm run docs:check
```

The Storybook deployment gate in `tests/storybook/storybook.spec.ts` checks the manager page, that every widget story and generated docs entry is indexed with the resizable, window frame, loading, mock data, and error stories, that the catalog overview pages are indexed with complete live galleries, that a card click navigates to the dedicated docs page, that the theme, color scheme, and size globals reach `data-ds-theme`, `data-ds-color-scheme`, `data-ds-density`, and the inherited size token while an explicit component size overrides them, the Grid Demo resizable widget frame story render, the Chart Demo dialog context story render, the Core Doc Viewer PDF context story render, and that every story renders without page or console errors.
See [ADR 0013](./adr/0013-storybook-docs-and-widget-stories.md) and [ADR 0026](./adr/0026-showcase-component-stories.md) for the tooling decisions and [storybook-instructions.md](../.github/instructions/storybook-instructions.md) for agent rules.
