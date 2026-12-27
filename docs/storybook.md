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

Storybook 10 includes Actions in its core package.
Wire host actions, callbacks, and other handlers with `fn()` from `storybook/test` or `action()` from `storybook/actions` so calls appear in the Actions panel.
Do not install `@storybook/addon-actions`; the published package is an empty stub and actions require no addon registration.

## Catalog discovery and preview setup

`libs/design-system/ui/.storybook/main.ts` discovers stories from:

- `libs/design-system/**/*.@(mdx|stories.@(js|jsx|ts|tsx))`
- `libs/widget-kit/**/*.@(mdx|stories.@(js|jsx|ts|tsx))`
- `libs/widget-frame/**/*.@(mdx|stories.@(js|jsx|ts|tsx))`
- `apps/widgets/**/storybook/**/*.@(mdx|stories.@(js|jsx|ts|tsx))`

`libs/design-system/ui/.storybook/tsconfig.json` includes the matching TypeScript files, including widget story mocks under `storybook/`.
The Sass include path `libs/design-system/styles/scss` is configured on the `storybook` and `build-storybook` targets, and `preview.scss` includes the shared `ds.base-reset` alongside the Storybook body styles.
The preview registers `provideDesignSystem({ density: "md" })` and mobile viewport presets for checking compact layouts.
Widget stories need no backend or Module Federation loader: import the widget component directly, let root-provided services such as `OrderService`, `InteropService`, `HostCommandService`, and `WidgetStateService` run in memory, and remember that `WidgetStateService` is session-only without a host persistence handler.
Use `applicationConfig` in a story when a widget needs a provider override or a widget-specific mock service.

## Story conventions

Design-system, widget-kit, and widget-frame stories live beside their components as `*.stories.ts`.
Widget remote Storybook files live under `apps/widgets/<domain>/<widget-group>/<widget>/storybook/`:

```text
apps/widgets/<domain>/<widget-group>/<widget>/
  storybook/
    <widget>.stories.ts
    <widget>.mocks.ts
    tsconfig.json
```

Keep widget-specific story mocks, host presets, action spies, and service overrides in `storybook/*.mocks.ts`, not in `src/`.
Widget application `tsconfig.app.json` includes only `src/**/*.ts`, so the `storybook/` folder stays out of the production remote build.
Each widget's `storybook/tsconfig.json` extends `../tsconfig.app.json` and includes `./**/*.ts` plus `../src/**/*.ts` so editors and typechecking cover story and mock files.
When a new story root lives outside the existing discovery globs, update both `libs/design-system/ui/.storybook/main.ts` and `libs/design-system/ui/.storybook/tsconfig.json`.

Use these title conventions:

- Design-system stories use their existing category titles such as `Components/Button`, `Forms/Input`, or `Data/Paginator`.
- Widget-kit stories use `Widget Kit/<Domain>/<Component>`.
- Widget-frame stories use `Widget Frame/Widget Frame`.
- Widget remote stories use `Widgets/<Domain>/<Group>/<Widget Name>`, for example `Widgets/Core/Data Display/Core Grid`.

Add concise JSDoc to component and widget inputs that need descriptions in generated docs.
Cover key states and variants, and include a mobile viewport story when the component or widget has compact behavior.

## Widget stories

`libs/design-system/ui/.storybook/widget-story-host.ts` is the shared Storybook-only helper, imported through the `@workspace/storybook` path alias.
It provides:

- `WidgetStoryHost`: renders a widget class through `NgComponentOutlet` with the `host` input inside a resizable frame container.
- `createWidgetStoryHostArgs(metadata, overrides)`: builds default story args from `WidgetMetadata`, including title, description, icon, tags, default cols, and default rows.
- `createWidgetStoryHostInputs(metadata, args, options)`: builds `WidgetHostInputs` with session-only storybook IDs and an Actions spy for `onAction`.
- `widgetStoryArgTypes`: controls for frame size, frame chrome, and host inputs, with the raw `host` input hidden.

The resizable frame container uses pixel `frameWidth` and `frameHeight` inputs, clamps to the viewport with `max-width: 100%`, and exposes a CSS drag-resize handle.
`cols` and `rows` control the frame header size readout independently of the pixel box size.
The default `onAction` spy is an `fn()` mock named `<widget-type>.host.onAction`, so `edit`, `remove`, `toggle-collapse`, and `notify` host intents appear in the Actions panel.
Pass a widget-specific spy from `storybook/<widget>.mocks.ts` when a play function needs to assert host actions.

A typical widget story renders the real widget inside the helper:

```ts
render: (args) => ({
    props: {
        component: CoreGrid,
        host: createWidgetStoryHostInputs(
            CORE_GRID_WIDGET_METADATA,
            args,
            { onAction: coreGridHostAction },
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
```

Start every widget story set with a resizable widget frame story and add compact, collapsed, manageable, and mobile viewport stories where those states are meaningful.
Every existing widget remote keeps this story set, its mocks, and its `storybook/tsconfig.json` under its own `storybook/` folder.
Do not duplicate behavior assertions from widget-local or showcase Playwright suites in stories; use the stories for visual inspection, docs, and Actions.

See [widget-stories.md](../.agents/skills/widget-manager/references/widget-stories.md) for the widget story recipe and [core-grid.md](../apps/widgets/core/data-display/core-grid/docs/core-grid.md) for the Core Grid story set.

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
npm run test:tools
npm run docs:check
```

The Storybook deployment gate in `tests/storybook/storybook.spec.ts` checks the manager page, that every widget story and generated docs entry is indexed with its resizable widget frame story, the Core Grid resizable widget frame story render, and that every story renders without page or console errors.
See [ADR 0013](./adr/0013-storybook-docs-and-widget-stories.md) for the tooling decision and [storybook-instructions.md](../.github/instructions/storybook-instructions.md) for agent rules.
