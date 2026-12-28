# Widget Stories

Read this when adding or updating a widget's Storybook stories, mocks, or widget storybook configuration.

## Folder layout

Put all widget Storybook files under the widget's `storybook/` folder, outside `src/`:

```text
apps/widgets/<domain>/<widget-group>/<widget>/
  storybook/
    <widget>.stories.ts
    <widget>.mocks.ts
    tsconfig.json
```

- Keep `tsconfig.app.json` scoped to `src/**/*.ts` so Storybook dependencies and mocks stay out of the production remote build.
- Make `storybook/tsconfig.json` extend `../tsconfig.app.json` and include `./**/*.ts` and `../src/**/*.ts`.
- Put widget-specific mocks, host presets, action spies, and service overrides in `storybook/<widget>.mocks.ts`.
- The shared catalog discovers `apps/widgets/**/storybook/**/*.@(mdx|stories.@(js|jsx|ts|tsx))` through `libs/design-system/ui/.storybook/main.ts` and compiles widget story files through `libs/design-system/ui/.storybook/tsconfig.json`.

## Shared helper

Import `WidgetStoryHost`, `createWidgetStoryHostArgs`, `createWidgetStoryHostInputs`, `widgetStoryArgTypes`, and `WidgetStoryHostArgs` from `@workspace/storybook`.

`libs/widget-frame/storybook/widget-story-host.ts` provides:

- `WidgetStoryHost`, which renders the host-owned `app-widget-frame` with `data-test="wframe-root"` around the widget class, passes the widget through `NgComponentOutlet` with the content-only `host` input, and supports the `workspace`, `window`, and `preview` variants inside a resizable frame container.
- `createWidgetStoryHostArgs(metadata, overrides)`, which builds default frame args from `WidgetMetadata`: title, description, icon, iconTone, tags, default cols, default rows, and `hideHeader` and `transparentBackground` from `metadata.frame` merged with `DEFAULT_WIDGET_FRAME_CONFIG`. `variant` defaults to `workspace`.
- `createWidgetStoryHostInputs(metadata, args, options)`, which builds only the content `WidgetHostInputs` contract with session-only IDs, an optional `dialog.context` from `dialogContext`, and an `fn()` spy for `onAction`. Never pass frame chrome, title, tags, cols, rows, or frame actions to widget content.
- `widgetStoryArgTypes`, which configures frame size, variant, chrome, frame config, window controls, loading and error state, dialog context, and hides the raw `host` input.

The frame supports pixel `frameWidth` and `frameHeight`, viewport clamping through `max-width: 100%`, and a CSS drag-resize handle.
`cols` and `rows` control the frame header size readout independently of the pixel size.
Per-widget stories focus on content, metadata frame defaults, sizing, and dialog context; exhaustive frame chrome behavior stays in `libs/widget-frame/src/lib/widget-frame/widget-frame.stories.ts`.

## Story file

Use the title convention `Widgets/<Domain>/<Group>/<Widget Name>`, for example `Widgets/Core/Data Display/Core Grid`.
Use the widget metadata description for `parameters.docs.description.component`; add concise JSDoc to the widget component or inputs when native docgen descriptions are useful.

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
                component: MY_WIDGET_METADATA.description,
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

Mocks file example:

```ts
export const myWidgetHostAction = fn().mockName("my-widget.host.onAction");

export function createMyWidgetStoryArgs(
    overrides: Partial<WidgetStoryHostArgs> = {},
): WidgetStoryHostArgs {
    return createWidgetStoryHostArgs(MY_WIDGET_METADATA, overrides);
}
```

## Required stories

Start each widget with a `ResizableWidgetFrame` story using the metadata defaults, then add states that matter for the widget:

- `WindowFrame`: `variant: "window"`, `movable: true`, `canMaximize: true`, `canClose: true`, `collapsible: false`, and `manageable: false` showing host-owned dialog window chrome.
- `CompactFrame`: narrow or tall frame showing toolbar wrapping and internal scrolling.
- `Collapsed`: `collapsed: true` showing the workspace frame collapsed state.
- `Manageable`: `manageable: true` showing edit and remove actions.
- `MobileViewport`: `mobilePortrait` viewport preset with a viewport-fitting width.
- `DialogContext`: for dialog-aware widgets, use `variant: "window"` with seeded identifiers in `dialogContext` so the widget renders its dialog context readout and scoped data.

Widget content host actions appear in the Actions panel through the mocks file spy.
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
npx nx run-many -t lint -p design-system,widgets-<name> --skip-nx-cache
npx nx run-many -t build -p design-system,widgets-<name> --skip-nx-cache
npm run docs:check
```

Verify the story canvas and Docs page, frame resizing controls and drag handle, Actions entries for host intents, mobile viewport behavior, and a clean console with no AG Grid or Highcharts diagnostics.
