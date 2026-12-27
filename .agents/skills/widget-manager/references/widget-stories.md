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

`libs/design-system/ui/.storybook/widget-story-host.ts` provides:

- `WidgetStoryHost`, which renders the widget class through `NgComponentOutlet` with the `host` input inside a resizable frame container.
- `createWidgetStoryHostArgs(metadata, overrides)`, which builds default args from `WidgetMetadata`: title, description, icon, iconTone, tags, default cols, and default rows.
- `createWidgetStoryHostInputs(metadata, args, options)`, which builds `WidgetHostInputs` with session-only IDs and an `fn()` spy for `onAction`.
- `widgetStoryArgTypes`, which configures frame size, chrome, host arg controls, and hides the raw `host` input.

The frame supports pixel `frameWidth` and `frameHeight`, viewport clamping through `max-width: 100%`, and a CSS drag-resize handle.
`cols` and `rows` control the frame header size readout independently of the pixel size.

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
            host: createWidgetStoryHostInputs(
                MY_WIDGET_METADATA,
                args,
                { onAction: myWidgetHostAction },
            ),
            frameWidth: args.frameWidth,
            frameHeight: args.frameHeight,
        },
        template: `
            <sb-widget-story-host
                [component]="component"
                [host]="host"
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

- `CompactFrame`: narrow or tall frame showing toolbar wrapping and internal scrolling.
- `Collapsed`: `collapsed: true`.
- `Manageable`: `manageable: true` showing edit and remove actions.
- `MobileViewport`: `mobilePortrait` viewport preset with a viewport-fitting width.

Widget host actions appear in the Actions panel through the mocks file spy.
Do not add actions assertions in stories when existing widget-local or showcase Playwright suites already cover the behavior.

## Rules

- Do not install `@storybook/addon-actions`; Storybook 10 includes Actions in core.
- Do not use Compodoc or configure `compodoc` options; `@storybook/angular-vite` extracts metadata in-process.
- Do not import the Storybook helper or `@storybook/*` packages from widget runtime code outside `storybook/`.
- Keep widget state in-memory in Storybook; `WidgetStateService` has no host persistence handler and stories require no backend or Module Federation runtime.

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
