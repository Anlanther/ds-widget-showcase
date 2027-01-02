# Design System Packages

Part of the [Workspace Projects](../workspace-projects.md) reference.

## design-system component libraries

Each Angular component family has its own Nx library, npm package, `project.json`, `ng-package.json`, `src/index.ts`, `README.md`, and `docs/` folder.
All design system component libraries use the `ds` Angular component prefix, consume `@design-system/tokens` directly or through `@design-system/ui`, consume `@design-system/styles` through Sass include paths, and write build output to `dist/libs/design-system/<package>`.
`@design-system/ui` depends on `@design-system/tokens` and `@design-system/icons`, and `@design-system/layout` depends only on `@design-system/tokens`.
`@design-system/pipes` is the exception: it depends on `@date-service/date-service` for date formatting and has no token, style, or component dependencies.

| Project                    | Location                        | Package                     | Contents                                                                                                                        |
| -------------------------- | ------------------------------- | --------------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| `design-system`            | `libs/design-system/ui`         | `@design-system/ui`         | Provider, service, density directive, re-exports, and primitives including key metrics, message bubbles, and typing indicators. |
| `design-system-navigation` | `libs/design-system/navigation` | `@design-system/navigation` | Lists, navigation lists, tabs, tab bars, and steppers.                                                                          |
| `design-system-forms`      | `libs/design-system/forms`      | `@design-system/forms`      | Form controls, inputs, the composer, and the rich text editor.                                                                  |
| `design-system-overlays`   | `libs/design-system/overlays`   | `@design-system/overlays`   | Menus, popovers, dialogs, bottom sheets, snackbars, tooltips, hover cards, and citation chips.                                  |
| `design-system-layout`     | `libs/design-system/layout`     | `@design-system/layout`     | Stack, inline, dividers, toolbars, grid lists, and sidenavs.                                                                    |
| `design-system-data`       | `libs/design-system/data`       | `@design-system/data`       | Sort headers, tables, tree tables, grouped tables, and paginators.                                                              |
| `design-system-disclosure` | `libs/design-system/disclosure` | `@design-system/disclosure` | Accordions and expansion panels.                                                                                                |
| `design-system-pickers`    | `libs/design-system/pickers`    | `@design-system/pickers`    | Date and time pickers, including the inline calendar.                                                                           |
| `design-system-pipes`      | `libs/design-system/pipes`      | `@design-system/pipes`      | Shared pipes including `dsDate` date formatting.                                                                                |
| `design-system-tree`       | `libs/design-system/tree`       | `@design-system/tree`       | Shared hierarchy core, draggable tree, checkbox tree, summary, and tree select.                                                 |

Key paths:

- `libs/design-system/ui/src/lib/core/` - design system provider, service, config, density directive, and `DsMediaQueryService`.
- `libs/design-system/ui/src/lib/components/` - foundational standalone components, each split into `.ts`, `.html`, `.scss`, and `.stories.ts` files.
- `libs/design-system/ui/.storybook/` - workspace Storybook configuration, preview providers, preview styles, and the shared widget story helper for design-system, widget-kit, widget-frame and widget remotes.
- `tsconfig.base.json` - defines the `@design-system/*` path aliases.
- `libs/design-system/ui/docs/` - shared component conventions and `@design-system/ui` component docs.
- Each component package's `docs/` folder - package documentation index and component docs.
- `libs/design-system/tokens/docs/` - token documentation.
- `libs/design-system/styles/docs/` - shared Sass helper documentation and include path setup.
- `docs/design-system.md` - overview, package layout, quick start, and showcase application summary.
- `docs/design-system-development.md` - component and token workflows, Storybook boundaries, dependency boundaries, release configuration, and checks.
- `docs/storybook.md` - workspace Storybook catalog, docs addon, global autodocs, Actions, widget-kit component stories, widget `storybook/` folders, shared widget story helper, and validation.

The `ui`, form, picker, and tree libraries declare `@angular/forms` as a peer dependency.
Component library builds use the `@nx/angular:package` executor.

## design-system-tokens

`design-system-tokens` is published as `@design-system/tokens`.
It owns the framework-agnostic token contract, named token libraries with light and dark palettes including configurable accent palettes, shared density scales including `accentWidth`, generated defaults, static CSS variables, and token types.

Key paths:

- `libs/design-system/tokens/themes/` - source files for the `indigo-slate`, `ember-clay`, and `teal-pine` token libraries, including light and dark accent palettes.
- `libs/design-system/tokens/density.json` - source of truth for shared density token values including `accentWidth`.
- `libs/design-system/tokens/scripts/generate.mjs` - generator entry point for typed token libraries and static CSS, including accent key and color validation, with modules under `scripts/lib/`.
- `libs/design-system/tokens/src/lib/generated/themes/` - generated per-theme token objects, shared density scales, and barrel with token library definitions and default token objects.
- `libs/design-system/tokens/tokens.css` - generated static CSS custom properties for every token library, accent palette, color scheme, and density.
- `libs/design-system/tokens/src/lib/css.ts` - runtime CSS generation for token overrides, including accent replacements and additions.
- `libs/design-system/tokens/src/lib/types.ts` - token group interfaces including `DsAccentTokens` and `DsDensityTokens`.
- `libs/design-system/tokens/src/lib/breakpoints.ts` - shared `DS_BREAKPOINTS` values and breakpoint media query helpers.
- `libs/design-system/tokens/docs/design-system-tokens.md` - token source, generation, static CSS, runtime theming, and density behavior.

Use `npx nx run design-system-tokens:generate` after editing token library or density sources.
Use `npx nx run design-system-tokens:check-generated` to verify generated artifacts in CI.
The build uses `@nx/js:tsc` and writes output to `dist/libs/design-system/tokens`.

## design-system-styles

`design-system-styles` is published as `@design-system/styles`.
It owns the framework-agnostic Sass mixins, functions, breakpoints, and base reset helpers that emit semantic `--ds-*` custom properties.

Key paths:

- `libs/design-system/styles/scss/` - public Sass partials including `_breakpoints.scss`, `_interaction.scss`, and `_viewport.scss`, plus the `_index.scss` entry point.
- `libs/design-system/styles/scripts/build.mjs` - copies the package manifest and Sass sources into `dist/libs/design-system/styles`.
- `libs/design-system/styles/docs/design-system-styles.md` - helper reference, include path setup, and styling rules.

Angular packages set `lib.styleIncludePaths` to `../styles/scss` in `ng-package.json`, and apps and widget remotes set `stylePreprocessorOptions.includePaths` to the workspace path in `rspack.config.ts`.
`@design-system/styles` has no JavaScript runtime entry point and is not added to `tools/module-federation/shared.ts`.

## design-system-icons

`design-system-icons` is published as `@design-system/icons`.
It owns icon definition types and the categorized built-in SVG icon registry.

Key paths:

- `libs/design-system/icons/src/lib/icons.ts` - public registry composition, category map, and fallback icon.
- `libs/design-system/icons/src/lib/icon-types.ts` - icon types and internal freeze and duplicate-name helpers.
- `libs/design-system/icons/src/lib/categories/` - one registry file per functional category: `navigation`, `actions`, `status`, `data`, `collaboration`, and `general`.
- `libs/design-system/icons/src/index.ts` - public API entry point.

The build uses `@nx/js:tsc` and writes output to `dist/libs/design-system/icons`.
