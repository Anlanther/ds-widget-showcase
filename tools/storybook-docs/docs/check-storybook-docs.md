# Storybook Docs Checker

`tools/storybook-docs/check-storybook-docs.mjs` validates workspace Storybook stories and widget documentation without network access or a Storybook build.
It runs through `npm run storybook:docs:check` and `npx nx run storybook-docs:check`.

## Checks

- Every `libs/design-system/**/*.stories.ts` meta sets `parameters.docs.description.component` to a non-empty string containing the `### When to use`, `### When not to use`, `### How to use`, and `### Related` headings.
- Every widget remote under `apps/widgets/**` has `storybook/<widget>.stories.ts` exporting `ResizableWidgetFrame`, `WindowFrame`, `LoadingWorkspace`, `LoadingWindow`, `LoadingPreview`, `LoadingContent`, `MockData`, `ErrorWorkspace`, `ErrorWindow`, and `ContentError`.
- Every widget has `storybook/<widget>.docs.ts` with `DESIGN_SYSTEM_COMPONENTS` and `CUSTOM_COMPONENTS` inventories, including inventories re-exported from `storybook/docs/` section files.
- `DESIGN_SYSTEM_COMPONENTS` matches the `@design-system/*` component classes imported under that widget's `src/`, ignoring type-only exports such as `DsBadgeVariant`.
- `CUSTOM_COMPONENTS` lists every component folder under `src/app/components/**` plus the root `src/app/<widget>.ts` component, and does not list missing widget-local component folders.
- Every widget `docs/<widget>.md` contains the `## Features`, `## Design system components`, and `## Custom components` headings.

## Behavior

- Widget discovery finds every `apps/widgets/**` package with a `project.json`.
- Relative imports and exports from `storybook/<widget>.docs.ts` are followed when locating the inventory arrays, so section files under `storybook/docs/` can re-export the arrays.
- Errors use the `[storybook-docs] <file>:<line> <message>` format and exit with code 1 when any check fails.
- The optional `LoadingAction` and `ActionError` stories follow `docs/storybook.md` when a widget has an in-flight action or failure path; they are not required by the static check.

## Module layout

Modules follow [tool-conventions.md](../../docs/tool-conventions.md) with checks, pure conventions and filesystem or parsing support.

- `check-storybook-docs.mjs` is the CLI entry point and the `checkStorybookDocs` facade.
- `checks/check-workspace.mjs` composes the design system story, widget story and widget docs checks.
- `checks/check-design-system-stories.mjs` validates design system story meta descriptions and required headings.
- `checks/check-widget-stories.mjs` validates required widget story exports.
- `checks/check-widget-docs.mjs` validates widget Markdown headings and delegates inventory checks.
- `checks/widget-docs-inventory.mjs` compares design system component inventories with widget source imports.
- `checks/widget-custom-components.mjs` compares custom component entries with widget component folders and the root widget component.
- `rules/storybook-conventions.mjs` owns the required headings and story names and pure heading helpers.
- `support/source-parsing.mjs` extracts story docs descriptions, story exports, design system imports and exported type names.
- `support/inventory-parsing.mjs` extracts array object literals and follows relative re-exports for widget docs inventories.
- `support/string-literal.mjs` decodes quoted strings and finds matching array or object delimiters.
- `support/workspace-files.mjs` walks workspace files and discovers widget packages.
- `tests/check-storybook-docs.test.mjs` covers valid fixtures and each reported violation.

## Tests

```sh
npm run test:tools
npx nx run storybook-docs:test
```
