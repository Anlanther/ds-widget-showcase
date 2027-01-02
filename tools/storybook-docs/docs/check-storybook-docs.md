# Storybook Docs Checker

`tools/storybook-docs/check-storybook-docs.mjs` validates workspace Storybook stories and widget documentation without network access or a Storybook build.
It runs through `npm run storybook:docs:check` and `npx nx run storybook-docs:check`.

## Checks

- Every `libs/design-system/**/*.stories.ts` meta sets `parameters.docs.description.component` to a non-empty string containing the `### When to use`, `### When not to use`, `### How to use`, and `### Related` headings.
- Every showcase `@Component` under `apps/showcase/src/app/**` has a colocated `<component>.stories.ts` file unless an entry in `rules/component-story-exemptions.mjs` exempts it for the `showcase` project.
- Showcase stories use the `Showcase/` title prefix, set `parameters.docs.description.component` with the four required headings, export `Default` and `MobileViewport`, and dialog components (`*-dialog.ts`) also export `Closed` and `Open`.
- Showcase story exemptions are per project, use the closed category list (`root-bootstrap`, `route-wrapper`, `integration-only`), require `reason`, `coverage`, and `owner`, and fail when they no longer match an existing `@Component` file.
- Showcase runtime source under `apps/showcase/src` must not import `@showcase/storybook`, `@storybook/*`, or `storybook/*`; only story files may import story-only helpers.
- Every publicly exported Angular component under `libs/widget-kit/**` has a colocated `<component-file>.stories.ts` story file, and a multi-component source file has a story file covering every exported component in that file.
- Every `libs/widget-kit/**/*.stories.ts` meta sets `parameters.docs.description.component` to a non-empty string with the required headings and sets a title starting with `Widget Kit/`.
- Widget-kit runtime code under `libs/widget-kit/**/src/` does not import `@storybook/*` or `@workspace/storybook`.
- Every widget remote under `apps/widgets/**` has `storybook/<widget>.stories.ts` exporting `ResizableWidgetFrame`, `WindowFrame`, `LoadingWorkspace`, `LoadingWindow`, `LoadingPreview`, `LoadingContent`, `MockData`, `ErrorWorkspace`, `ErrorWindow`, and `ContentError`.
- Every widget has `storybook/<widget>.docs.ts` with `DESIGN_SYSTEM_COMPONENTS` and `CUSTOM_COMPONENTS` inventories, including inventories re-exported from `storybook/docs/` section files.
- `DESIGN_SYSTEM_COMPONENTS` matches the `@design-system/*` component classes imported under that widget's `src/`, ignoring type-only exports such as `DsBadgeVariant`.
- `CUSTOM_COMPONENTS` lists every component folder under `src/app/components/**` plus the root `src/app/<widget>.ts` component, and does not list missing widget-local component folders.
- Every widget `docs/<widget>.md` contains the `## Features`, `## Design system components`, and `## Custom components` headings.
- Every top-level Storybook folder discovered from story titles has a matching `<category>.mdx` overview page under `libs/design-system/ui/storybook/pages/` with `<Meta title="<Category> Overview" />`.
- Each catalog overview page links to every docs entry in its folder exactly once using `?path=/docs/<docs-id>`, with no duplicate or out-of-folder links.
- `libs/design-system/ui/storybook/pages/introduction.mdx` sets `<Meta title="Introduction" />` and links to every category overview page.

## Behavior

- Widget discovery finds every `apps/widgets/**` package with a `project.json`.
- Relative imports and exports from `storybook/<widget>.docs.ts` are followed when locating the inventory arrays, so section files under `storybook/docs/` can re-export the arrays.
- Errors use the `[storybook-docs] <file>:<line> <message>` format and exit with code 1 when any check fails.
- The optional `LoadingAction` and `ActionError` stories follow `docs/storybook.md` when a widget has an in-flight action or failure path; they are not required by the static check.

## Module layout

Modules follow [tool-conventions.md](../../docs/tool-conventions.md) with checks, pure conventions and filesystem or parsing support.

- `check-storybook-docs.mjs` is the CLI entry point and the `checkStorybookDocs` facade.
- `checks/check-workspace.mjs` composes the design system story, showcase story, widget-kit story, widget story, widget docs and catalog page checks.
- `checks/check-design-system-stories.mjs` validates design system story meta descriptions and required headings.
- `checks/check-showcase-stories.mjs` validates showcase component story coverage, titles, docs headings, required story exports, per-project exemptions and story-only imports.
- `checks/check-widget-kit-stories.mjs` validates widget-kit component story coverage, titles, description headings and runtime Storybook import isolation.
- `checks/check-widget-stories.mjs` validates required widget story exports.
- `checks/check-widget-docs.mjs` validates widget Markdown headings and delegates inventory checks.
- `checks/check-catalog-pages.mjs` validates the introduction page, folder overview pages, overview meta titles, and complete one-to-one card links.
- `checks/widget-docs-inventory.mjs` compares design system component inventories with widget source imports.
- `checks/widget-custom-components.mjs` compares custom component entries with widget component folders and the root widget component.
- `rules/storybook-conventions.mjs` owns the required headings, story names and widget-kit title prefix and pure heading, component coverage and title helpers.
- `rules/component-story-exemptions.mjs` owns the per-project component story exemption registry.
- `rules/catalog-conventions.mjs` owns catalog page titles, file names, docs id sanitization, MDX meta extraction and card link parsing.
- `support/source-parsing.mjs` extracts story docs descriptions, story titles, story exports, component classes, design system imports and exported type names.
- `support/widget-kit-components.mjs` discovers public component source files from widget-kit package entry points.
- `support/inventory-parsing.mjs` extracts array object literals and follows relative re-exports for widget docs inventories.
- `support/string-literal.mjs` decodes quoted strings and finds matching array or object delimiters.
- `support/workspace-files.mjs` walks workspace files and discovers widget packages.
- `tests/check-storybook-docs.test.mjs` covers valid fixtures and each reported violation.

## Tests

```sh
npm run test:tools
npx nx run storybook-docs:test
```
