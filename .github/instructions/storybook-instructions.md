# Storybook Instructions

Applies to Storybook configuration, docs, stories, widget storybook folders, and Storybook validation.

- Use the shared catalog in `libs/design-system/ui/.storybook` and keep the `design-system:storybook`, `build-storybook`, and `static-storybook` targets and `dist/storybook/design-system` output stable.
- Use `@storybook/addon-docs` for docs and rely on `@storybook/angular-vite` in-process Angular metadata extraction; do not install `@compodoc/compodoc`, generate `documentation.json`, call `setCompodocJson`, or set the deprecated `compodoc` and `compodocArgs` options.
- Keep `tags: ["autodocs"]` enabled globally in `preview.ts` and opt out with `tags: ["!autodocs"]` only when a generated docs page adds no value.
- Define the theme, color scheme, and size toolbar globals in `libs/design-system/ui/.storybook/design-system-globals.ts`, register them through `globalTypes` and `initialGlobals` in `preview.ts`, and apply them through `DsDesignSystemService` inside the story application; do not write `data-ds-*` attributes directly or add another toolbar for the same settings.
- Leave `size` out of story default args so components inherit the global size, and keep story `size` controls offering `inherit` mapped to `undefined`; only dedicated size stories set an explicit `size`.
- Use `fn()` from `storybook/test` or `action()` from `storybook/actions` for Actions; do not install `@storybook/addon-actions`.
- Put a widget's stories, mocks, docs, and `storybook/tsconfig.json` under `apps/widgets/<domain>/<widget-group>/<widget>/storybook/`; keep Storybook files out of `src/` and keep `tsconfig.app.json` scoped to `src/**/*.ts`.
- Split widget mocks by concept under `storybook/mocks/` with `index.ts` as the import surface: story arguments and presets in `story-args.mocks.ts`, Actions spies in `spies.mocks.ts`, fixtures in `fixtures.mocks.ts`, service providers and deferred or failing overrides in `providers.mocks.ts`, and play helpers in `play.mocks.ts` when needed.
- Split widget documentation markdown by section under `storybook/docs/` with `index.ts` composing the sections: `what-it-is.docs.ts`, `features.docs.ts`, `design-system-components.docs.ts`, `custom-components.docs.ts`, `host-contract.docs.ts`, and `story-guide.docs.ts`, with shared interfaces in `types.ts`. Import the composed markdown from `./docs` for `parameters.docs.description.component`.
- Use `Widgets/<Domain>/<Group>/<Widget Name>` titles for widget stories and derive default args and descriptions from widget metadata.
- Render the real widget with `WidgetStoryHost`, `createWidgetStoryHostInputs`, `createWidgetStoryHostArgs`, and `widgetStoryArgTypes` from `@workspace/storybook`; do not add Storybook imports to widget runtime code.
- `WidgetStoryHost` simulates the host-owned frame by rendering `app-widget-frame` with `data-test="wframe-root"` around widget content in `workspace`, `window`, or `preview` variants; `createWidgetStoryHostInputs` returns only the content `WidgetHostInputs` contract, including optional `dialog.context` from story `dialogContext`.
- Include a resizable widget frame story with `frameWidth` and `frameHeight` controls, CSS drag resizing, and `cols` and `rows` controls for the frame size readout, a `WindowFrame` story using `variant: "window"`, and compact, collapsed, manageable, and mobile viewport stories where meaningful.
- Use a `DialogContext` story with `variant: "window"` and seeded `dialogContext` values for dialog-aware widgets. Keep per-widget stories focused on content, metadata frame defaults, sizing, and dialog context; exhaustive frame behavior stays in `widget-frame.stories.ts`.
- Wire widget content host actions to an Actions spy in `storybook/mocks/spies.mocks.ts` and keep widget-specific fixtures, service overrides, and play helpers in the matching `storybook/mocks/` files.
- Update the story glob in `libs/design-system/ui/.storybook/main.ts` and includes in `libs/design-system/ui/.storybook/tsconfig.json` when adding a story root outside the existing globs.
- Run `npx nx run design-system:storybook`, `npx nx run design-system:build-storybook`, and `npm run test:deploy-storybook` after changing Storybook configuration or stories; treat page and console errors as failures, and verify stories under each theme, light and dark color scheme, and size toolbar setting.
- Run `npx nx run-many -t lint -p design-system,widgets-<name> --skip-nx-cache`, `npx nx run-many -t build -p design-system,widgets-<name> --skip-nx-cache`, and `npm run docs:check` after story or documentation changes.

See [storybook.md](../../docs/storybook.md) for the catalog structure, helper API, and examples.
