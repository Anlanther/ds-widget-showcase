# Widget Stories

Read this when adding or updating a widget's Storybook stories, mocks, docs, or widget storybook configuration.

## Folder layout

Put all widget Storybook files under the widget's `storybook/` folder, outside `src/`:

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

- Keep `tsconfig.app.json` scoped to `src/**/*.ts` so Storybook dependencies, mocks, and docs stay out of the production remote build.
- Make `storybook/tsconfig.json` extend `../tsconfig.app.json` and include `./**/*.ts` and `../src/**/*.ts`.
- Split widget mocks by concept under `storybook/mocks/` and import them through `storybook/mocks/index.ts` from stories with `from "./mocks"`.
    - `story-args.mocks.ts`: story presets and the `create<Widget>StoryArgs()` factory backed by `createWidgetStoryHostArgs`.
    - `spies.mocks.ts`: `fn()` Actions spies for host actions, frame retry, interop, host commands, and service requests.
    - `fixtures.mocks.ts`: fixture data, dialog contexts, and pure fixture helpers; reuse public service fixture factories such as `createMockDemoOrders()` and `createMockQuotes()` when available instead of copying fixtures.
    - `providers.mocks.ts`: fixture, pending, deferred, and failing Angular provider overrides and their service stubs; use `interopFixtureProvider` from `@interop/storybook` for interop stubs.
    - `play.mocks.ts`: Storybook play helpers built on `waitForTestId`, `clickTestId`, `fillInputTestId`, and `clickText` from `@workspace/storybook` when the widget has interactions to exercise.
    - `index.ts`: barrel that re-exports every mocks file and is the only mocks import path stories use.
- Split widget documentation content by section under `storybook/docs/` and import the composed markdown through `storybook/docs/index.ts` with `from "./docs"`.
    - `features.docs.ts`, `design-system-components.docs.ts`, `custom-components.docs.ts`, `host-contract.docs.ts`, and `story-guide.docs.ts` import doc interfaces from `@workspace/storybook`; `features.docs.ts`, `host-contract.docs.ts`, and `story-guide.docs.ts` export structured content arrays, while `design-system-components.docs.ts` and `custom-components.docs.ts` re-export the inventories from `storybook/<widget>.docs.ts`.
    - Keep `DESIGN_SYSTEM_COMPONENTS` and `CUSTOM_COMPONENTS` in `storybook/<widget>.docs.ts`; `design-system-components.docs.ts` and `custom-components.docs.ts` re-export those arrays for the docs section layout.
    - Match `DESIGN_SYSTEM_COMPONENTS` to the `@design-system/*` component classes imported under `src/`, and list every `src/app/components/**` folder plus the root widget component in `CUSTOM_COMPONENTS`.
    - `index.ts` composes the sections with `buildWidgetStoryDocs` from `@workspace/storybook`, which derives the What it is section from widget metadata and renders the tables.
    - `index.ts` exports the final markdown for `parameters.docs.description.component`.
- Keep the `## Features`, `## Design system components`, and `## Custom components` headings in `docs/<widget>.md`.
- Run `npm run storybook:docs:check` to validate required story exports, widget docs inventories, and widget docs headings.
- The shared catalog discovers `apps/widgets/**/storybook/**/*.@(mdx|stories.@(js|jsx|ts|tsx))` through `libs/design-system/ui/.storybook/main.ts` and compiles widget story files, mocks, and docs through `libs/design-system/ui/.storybook/tsconfig.json`.

## Shared helpers

Import `WidgetStoryHost`, `createWidgetStoryHostArgs`, `createWidgetStoryHostInputs`, `widgetStoryArgTypes`, `WidgetStoryHostArgs`, `buildWidgetStoryDocs`, and the doc interfaces `DesignSystemComponentDoc`, `CustomComponentDoc`, `StoryGuideEntry`, and `WidgetStoryDocsContent`, plus the interaction helpers `waitForTestId`, `clickTestId`, `fillInputTestId`, and `clickText`, from `@workspace/storybook`.

`libs/widget-frame/storybook/widget-story-host.ts` provides:

- `WidgetStoryHost`, which renders the host-owned `app-widget-frame` with `data-test="wframe-root"` around the widget class, passes the widget through `NgComponentOutlet` with the content-only `host` input, and supports the `workspace`, `window`, and `preview` variants inside a resizable frame container.
- `createWidgetStoryHostArgs(metadata, overrides)`, which builds default frame args from `WidgetMetadata`: title, description, icon, iconTone, tags, default cols, default rows, and `hideHeader` and `transparentBackground` from `metadata.frame` merged with `DEFAULT_WIDGET_FRAME_CONFIG`. `variant` defaults to `workspace`.
- `createWidgetStoryHostInputs(metadata, args, options)`, which builds only the content `WidgetHostInputs` contract with session-only IDs, `readOnly`, optional `features` access, an optional `dialog.context` from `dialogContext`, and an `fn()` spy for `onAction`. Never pass frame chrome, title, tags, cols, rows, or frame actions to widget content.
- Seed persisted widget state slices through `WidgetStateService.replace()` provider fixtures when stories need saved state such as snapshots; use `features` and `readOnly` story args for permission and read-only states.
- `widgetStoryArgTypes`, which configures frame size, variant, chrome, frame config, window controls, loading and error state, dialog context, and hides the raw `host` input.

The frame supports pixel `frameWidth` and `frameHeight`, viewport clamping through `max-width: 100%`, and a CSS drag-resize handle.
`cols` and `rows` control the frame header size readout independently of the pixel size.
Per-widget stories focus on content, metadata frame defaults, sizing, and dialog context; exhaustive frame chrome behavior stays in `libs/widget-frame/src/lib/widget-frame/widget-frame.stories.ts`.

`libs/widget-frame/storybook/widget-story-docs.ts` provides `buildWidgetStoryDocs`, which composes `## What it is`, `## Features`, `## Design system components`, `## Custom components`, `## Host contract`, and `## Story guide` from widget metadata and the `storybook/docs/` content files.
`libs/widget-frame/storybook/widget-story-interactions.ts` provides the shared play helpers `waitForTestId`, `clickTestId` with optional `requireEnabled`, `fillInputTestId`, and `clickText`; widget `play.mocks.ts` files call these instead of duplicating waits and `fireEvent` calls.

`libs/interop/storybook/` provides `createInteropFixtureService` and `interopFixtureProvider` through `@interop/storybook`.
Messaging widgets build fixture, pending, and failing `InteropService` providers with `interopFixtureProvider({ messages, deliver, pending, onSubscribe, onPublish })`, passing their `storybook/mocks/spies.mocks.ts` spies as `onSubscribe` and `onPublish`.
Story fixtures for shared demo services use their public fixture factories, for example `createMockDemoOrders()` from `@core-demo-service/core-demo-service` and `createMockInstruments()` and `createMockQuotes()` from `@instrument-service/instrument-service`.

## Story file

Use the title convention `Widgets/<Domain>/<Group>/<Widget Name>`, for example `Widgets/Core/Data Display/Grid Demo`.
Build `parameters.docs.description.component` from the widget documentation markdown exported by `storybook/docs/index.ts`; add concise JSDoc to the widget component or inputs when native docgen descriptions are useful.

Typical meta and render:

```ts
const meta: Meta<WidgetStoryHostArgs> = {
    title: "Widgets/<Domain>/<Group>/<Widget Name>",
    component: MyWidget,
    tags: ["autodocs"],
    decorators: [moduleMetadata({ imports: [WidgetStoryHost] })],
    parameters: {
        layout: "centered",
        docs: {
            description: {
                component: MY_WIDGET_STORY_DOCS,
            },
        },
    },
    args: createMyWidgetStoryArgs(),
    argTypes: widgetStoryArgTypes,
    render: (args) => ({
        props: {
            component: MyWidget,
            host: createWidgetStoryHostInputs(MY_WIDGET_METADATA, args, {
                onAction: myWidgetHostAction,
            }),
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
};
```

Mocks example with `storybook/mocks/` concept files:

```ts
// storybook/mocks/story-args.mocks.ts
export function createMyWidgetStoryArgs(
    overrides: Partial<WidgetStoryHostArgs> = {},
): WidgetStoryHostArgs {
    return createWidgetStoryHostArgs(MY_WIDGET_METADATA, overrides);
}

// storybook/mocks/spies.mocks.ts
export const myWidgetHostAction = fn().mockName("my-widget.host.onAction");

// storybook/mocks/index.ts
export * from "./fixtures.mocks";
export * from "./story-args.mocks";
export * from "./spies.mocks";
```

Import story args, spies, fixtures, providers, and play helpers from `./mocks`, and import the composed docs markdown from `./docs`.

## Required stories

Start each widget with a `ResizableWidgetFrame` story using the metadata defaults, then add states that matter for the widget:

- `WindowFrame`: `variant: "window"`, `movable: true`, `canMaximize: true`, `canClose: true`, `collapsible: false`, and `manageable: false` showing host-owned dialog window chrome.
- `CompactFrame`: narrow or tall frame showing toolbar wrapping and internal scrolling.
- `Collapsed`: `collapsed: true` showing the workspace frame collapsed state.
- `Manageable`: `manageable: true` showing edit and remove actions.
- `MobileViewport`: `mobilePortrait` viewport preset with a viewport-fitting width.
- `DialogContext`: for dialog-aware widgets, use `variant: "window"` with seeded identifiers in `dialogContext` so the widget renders its dialog context readout and scoped data.
- `LoadingWorkspace`, `LoadingWindow`, `LoadingPreview`: frame `loading: true` in the `workspace`, `window`, and `preview` variants.
- `LoadingContent`: a deterministic pending or deferred service stub from `providers.mocks.ts` so the widget's own `ds-empty-state` loading state renders the loading copy from `docs/loading-states.md`.
- `LoadingAction`: only for widgets with an in-flight action, such as Grid Demo save or paging and chat sending, using a deferred service stub.
- `MockData`: realistic fixture data from the widget mock services with every host intent and content output wired to `fn()` spies in `spies.mocks.ts` so interactions appear in the Actions panel.
- Add capability and permission states such as disabled features, restricted action permissions, and host `readOnly` when a widget consumes `host().features`.
- `ErrorWorkspace`, `ErrorWindow`: frame `error` state with `showRetry` wired to an `fn()` spy.
- `ContentError`: a failing service override from `providers.mocks.ts` with Retry wired.
- `ActionError`: only for widgets with a failure path.

Widget content host actions appear in the Actions panel through the `storybook/mocks/spies.mocks.ts` spy.
Do not add actions assertions in stories when existing widget-local or showcase Playwright suites already cover the behavior.

## Rules

- Do not install `@storybook/addon-actions`; Storybook 10 includes Actions in core.
- Do not use Compodoc or configure `compodoc` options; `@storybook/angular-vite` extracts metadata in-process.
- Do not import the Storybook helper or `@storybook/*` packages from widget runtime code outside `storybook/`.
- Keep widget state in-memory in Storybook; `WidgetStateService` has no host persistence handler and stories require no backend or Module Federation runtime.
- Keep per-widget stories complementary to `widget-frame.stories.ts`; do not duplicate exhaustive frame chrome coverage.

## Validation

Run these commands after changing widget stories or mocks:

```sh
npx nx run design-system:storybook
npx nx run design-system:build-storybook
npm run test:deploy-storybook
npm run storybook:docs:check
npx nx run-many -t lint -p design-system,widgets-<name> --skip-nx-cache
npx nx run-many -t build -p design-system,widgets-<name> --skip-nx-cache
npm run docs:check
```

Verify the story canvas and Docs page, frame resizing controls and drag handle, Actions entries for host intents, mobile viewport behavior, and a clean console with no AG Grid or Highcharts diagnostics.
