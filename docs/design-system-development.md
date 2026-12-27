# Design System Development

This document covers working on the design system packages and the workspace guards around them.

## Project layout

- `libs/design-system/tokens` is the framework-agnostic `@design-system/tokens` package with named token libraries and light/dark palettes in `themes/`.
- `libs/design-system/styles` is the framework-agnostic Sass `@design-system/styles` package with shared mixins, functions, breakpoints, touch and safe-area helpers, and base reset; it is consumed through Sass include paths and has no JavaScript runtime entry point.
- `libs/design-system/icons` is the framework-agnostic `@design-system/icons` package with categorized built-in icon definitions.
- `libs/design-system/ui` is the Angular `@design-system/ui` package for the provider, service, density directive, and foundational primitives.
- `libs/design-system/navigation` is the Angular `@design-system/navigation` package for navigation lists, tabs, tab bars, lists, and steppers.
- `libs/design-system/forms` is the Angular `@design-system/forms` package for form controls.
- `libs/design-system/overlays` is the Angular `@design-system/overlays` package for overlays and shared overlay infrastructure.
- `libs/design-system/layout` is the Angular `@design-system/layout` package for layout primitives.
- `libs/design-system/data` is the Angular `@design-system/data` package for data components.
- `libs/design-system/disclosure` is the Angular `@design-system/disclosure` package for accordions and expansion panels.
- `libs/design-system/pickers` is the Angular `@design-system/pickers` package for date and time pickers.
- `libs/design-system/pipes` is the Angular `@design-system/pipes` package for shared standalone pipes, including `dsDate` date formatting.
- `libs/design-system/tree` is the Angular `@design-system/tree` package for the draggable CRUD tree and its node slot directives.
- `libs/design-system/ui/src/lib/core` contains the provider, service, config, density directive, and media query service.
- `libs/design-system/ui/src/lib/components` contains the foundational primitives.
- `libs/design-system/ui/.storybook` contains Storybook configuration, preview providers, and preview styles.
- Each component package has its own `project.json`, `package.json`, `ng-package.json`, TypeScript configs, `src/index.ts`, `README.md`, and `docs/` folder.
- Components are previewed through colocated `*.stories.ts` files in Storybook.
- `apps/widgets/<domain>/<widget-group>/<widget-name>` is an independently deployable Module Federation remote application that composes design system components and content layout, and exposes `./Widget` and `./Metadata`; the domain folder matches the widget's `domain:<id>` tag, the group matches `configuration/domains/<domain>.json`, and build artifacts stay under `dist/apps/widgets/<widget-name>/browser`.
- `libs/widget-frame` is the shared `@widget-frame/widget-frame` presentation library used by the host for workspace, window, and preview frames and by widgets for content layout and standalone preview shells.
- Shared widget component libraries for domain-aware components used by multiple widgets live under `libs/widget-kit/<domain>` as `@widget-kit/<domain>` packages; see [shared-widget-components.md](./shared-widget-components.md).
- `tools/module-federation` contains the shared singleton runtime config in `shared.ts` and Rspack federation overrides in `rspack.ts` used by the host and widget remotes.
- `tools/widget-plugin` is the local Nx plugin with the `widget-library` generator used to create nested widget remotes; the generator requires a registered `--project`, reads the ownership record and widget inventory, and does not edit host manifest or `implicitDependencies` files.
- `apps/showcase` is the Module Federation host application used to verify the design system end to end.

Each component package compiles through `ng-packagr` from its own `ng-package.json`.
Component packages import each other by package name through `tsconfig.base.json` aliases and declare those packages as dependencies in their `package.json`.
No package deep-imports another package's source files.

## Token workflow

1. Edit a token library in `libs/design-system/tokens/themes/`, for example `indigo-slate.json`, `ember-clay.json`, or `teal-pine.json`, including its `dark` overrides and its `accents` and `dark.accents` palettes.
2. Edit `libs/design-system/tokens/density.json` when changing shared density scales, including `accentWidth`.
3. Run `npx nx run design-system-tokens:generate`.
4. Review the updated `libs/design-system/tokens/src/lib/generated/themes/` files and `libs/design-system/tokens/tokens.css`.
5. Run `npx nx run design-system-tokens:check-generated` to confirm generated artifacts match the source.
6. Start the local backend with `npx nx run local-backend:serve`, serve the showcase host with one or more widget remotes that display tokens, for example `npx nx run-many -t serve -p showcase widgets-send-message`, and verify the density, token libraries, light and dark mode, accent tones, and contrast behavior.

The generator validates required theme sections, matching keys across every token library, matching `dark` override keys, matching density scale keys, kebab-case accent keys, valid accent colour values, and non-empty colour token strings in both schemes.
The generated files are committed so builds and applications do not need to run generation first.
Do not hand-edit generated token libraries or static CSS.

## Adding or changing components

- Components are standalone and use the default `OnPush` change detection.
- Use signal `input()`, `output()`, and `model()` APIs.
- Keep templates and styles in separate `.html` and `.scss` files with relative `templateUrl` and `styleUrl`.
- Use existing semantic CSS custom properties instead of hardcoded colours and dimensions.
- Load shared Sass helpers with `@use "index" as ds;` and add `lib.styleIncludePaths: ["../styles/scss"]` to `ng-package.json` when a component package uses `@design-system/styles`.
- Support mobile and touch input in every component: apply touch target and form text size helpers, gate hover styling, use shared breakpoints and `DsMediaQueryService` for responsive structure, keep overlays viewport-capped, and verify coarse-pointer viewports; see [mobile-instructions.md](../.github/instructions/mobile-instructions.md).
- Import token types from `@design-system/tokens` and icon types from `@design-system/icons`.
- Consume semantic token CSS custom properties only; components must render correctly with every token library in `DS_THEMES` and with both light and dark schemes.
- Use categorical accent tokens (`--ds-accent-color-<key>`) for identity accents such as `ds-card` `accentTone`, resolve unknown or unsafe accent keys to neutral, and use `--ds-accent-width` for accent lines and indicators instead of hardcoded widths.
- Add the component to the owning package's public API file:
    - Core and foundational primitives: `libs/design-system/ui/src/index.ts`.
    - Navigation components: `libs/design-system/navigation/src/index.ts`.
    - Form controls: `libs/design-system/forms/src/index.ts`.
    - Overlays: `libs/design-system/overlays/src/index.ts`.
    - Layout primitives: `libs/design-system/layout/src/index.ts`.
    - Data components: `libs/design-system/data/src/index.ts`.
    - Disclosure components: `libs/design-system/disclosure/src/index.ts`.
    - Picker components: `libs/design-system/pickers/src/index.ts`.
    - Shared pipes: `libs/design-system/pipes/src/index.ts`.
    - Tree components: `libs/design-system/tree/src/index.ts`.
- Component packages import foundational symbols from `@design-system/ui`, form and picker packages may import overlay infrastructure from `@design-system/overlays`, and the tree package imports `DsInput` from `@design-system/forms` for inline rename editing.
- Create a new component package when a family needs independent ownership or build boundaries; do not add secondary entry points to an existing package.
- Add every new `@design-system/<domain>`, `@widget-kit/<domain>`, service, interop, shared-state, or widget-frame package that the host and remotes both import to `createSharedConfig()` in `tools/module-federation/shared.ts` so the showcase host and widget remotes share one singleton instance.
- Add or update the component's `*.stories.ts` file so Storybook covers its key states and variants.
- Route all date parsing, arithmetic, comparison, timestamps, and formatting through `DateService` from `@date-service/date-service`; use `dsDate` from `@design-system/pipes` or template-only Angular `DatePipe` in templates, and never native Date APIs in TypeScript.
- Verify component changes used by remote widgets by serving showcase with the relevant widget remotes; with the local backend running, serving showcase alone renders the host shell but the widget menu reports unavailable remotes and widget slots report remote load errors.
- Add unit and interaction test coverage before relying on a component in many applications.

### Adding an icon

See [design-system-icons.md](../libs/design-system/icons/docs/design-system-icons.md) for the icon package API, categorized built-in registry, and rendering and fallback behavior.

1. Add the definition to the matching functional category file under `libs/design-system/icons/src/lib/categories/`: `navigation`, `actions`, `status`, `data`, `collaboration`, or `general`.
2. Keep the `paths` array and optional `viewBox` or `filled` properties on the definition.
3. Rely on the existing `DsIconRegistry` types, category registries, duplicate-name guard, and deep-frozen default export.
4. Prefer semantic names that are independent of a specific visual rendering, and do not rename existing built-in icon keys.

## Storybook

Components are previewed through colocated `*.stories.ts` files in Storybook.
Storybook configuration lives in `libs/design-system/ui/.storybook` and discovers stories from every design system component package, the `widget-kit` packages, and `libs/widget-frame`.
Storybook bundles with Vite through `@storybook/angular-vite`, and the `@design-system/styles` Sass include path is configured through `stylePreprocessorOptions.includePaths` on the `storybook` and `build-storybook` targets.
The preview registers `provideDesignSystem({ density: "md" })` and includes the static token stylesheet with all token libraries, with mobile viewport presets for checking compact layouts.
Accent changes should be verified in Storybook with multiple configured accent keys, the neutral fallback, and the no-accent default across every token library, light and dark schemes, and all densities.
Start the component catalog on port `4500`:

```sh
npx nx run design-system:storybook
```

Build the static Storybook:

```sh
npx nx run design-system:build-storybook
```

The static output is written to `dist/storybook/design-system`.
Set `STORYBOOK_BASE_PATH` to build Storybook for a deployment base path, and run `npm run test:deploy-storybook` after building to smoke-test every story; see [deployment.md](./deployment.md).

## Dependency boundaries

Nx project tags enforce the dependency graph through `@nx/enforce-module-boundaries` in `eslint.config.mjs`.
This table is the canonical tag reference; other workspace docs and skills link here instead of repeating the allowed tag lists.

| Source tag           | Allowed dependency tags                                                                           |
| -------------------- | ------------------------------------------------------------------------------------------------- |
| `type:tokens`        | `type:tokens`                                                                                     |
| `type:icons`         | `type:icons`                                                                                      |
| `type:styles`        | `type:styles`                                                                                     |
| `type:ui`            | `type:ui`, `type:tokens`, `type:icons`, `type:styles`, `type:util`                                |
| `type:widget-lib`    | `type:widget-lib`, `type:ui`, `type:tokens`, `type:icons`, `type:styles`, `type:util`             |
| `type:widget-remote` | `type:widget-lib`, `type:ui`, `type:tokens`, `type:icons`, `type:styles`, `type:util`             |
| `type:app`           | `type:app`, `type:widget-lib`, `type:ui`, `type:tokens`, `type:icons`, `type:styles`, `type:util` |

The workspace uses `scope:design-system`, `scope:widgets`, `scope:showcase`, and `scope:workspace` tags in addition to the type tags.
Widget remotes and domain-owned service libraries also carry one `project:<id>` and one `domain:<id>` tag validated by `npx nx run projects:check`; these tags classify ownership and are intentionally not import constraints, so declared public libraries remain importable across domains while remotes cannot import another remote or the host; see [domain-ownership.md](../configuration/docs/domain-ownership.md).
Shared widget-kit packages record their maintainers, reviewers, supported consumers, compatibility window and consumer validation commands in the owning project's `sharedPackages` registry entry and are registered in `createSharedConfig()`; see [shared-widget-components.md](./shared-widget-components.md#shared-package-registry-records).
Do not add Angular or UI imports to tokens, styles, or icons.
Do not add app imports to the design system packages.
`type:styles` libraries expose Sass files consumed through `stylePreprocessorOptions.includePaths` or `lib.styleIncludePaths`; ESLint module boundaries do not inspect those Sass imports, so keep Sass entry points documented and linted.

## Release and publishing

`nx.json` defines a fixed release group named `design-system` containing:

- `design-system-tokens`
- `design-system-styles`
- `design-system-icons`
- `design-system`
- `design-system-navigation`
- `design-system-forms`
- `design-system-overlays`
- `design-system-layout`
- `design-system-data`
- `design-system-disclosure`
- `design-system-pickers`
- `design-system-pipes`
- `design-system-tree`

The fixed relationship keeps token, icon, and Angular component package versions aligned when releasing.
Each design system project has an `nx-release-publish` target and release manifest configuration.
Workspace libraries such as widget-kit packages, `libs/widget-frame`, `libs/interop`, `libs/shared-state`, and `libs/testing-utils` are not part of the `design-system` release group; add release configuration and `docs/local-registry.md` updates only when publishing is explicitly decided.

Build outputs:

- `dist/libs/design-system/tokens` for `@design-system/tokens`.
- `dist/libs/design-system/styles` for `@design-system/styles`.
- `dist/libs/design-system/icons` for `@design-system/icons`.
- `dist/libs/design-system/ui` for `@design-system/ui`.
- `dist/libs/design-system/navigation` for `@design-system/navigation`.
- `dist/libs/design-system/forms` for `@design-system/forms`.
- `dist/libs/design-system/overlays` for `@design-system/overlays`.
- `dist/libs/design-system/layout` for `@design-system/layout`.
- `dist/libs/design-system/data` for `@design-system/data`.
- `dist/libs/design-system/disclosure` for `@design-system/disclosure`.
- `dist/libs/design-system/pickers` for `@design-system/pickers`.
- `dist/libs/design-system/pipes` for `@design-system/pipes`.
- `dist/libs/design-system/tree` for `@design-system/tree`.

The tokens build copies `tokens.css`, `density.json`, and the `themes/` token library sources into the package output.
Each component package declares its `@design-system/*` dependencies and lists them in `allowedNonPeerDependencies` in its `ng-package.json`.
The `ui`, form, and picker packages declare `@angular/forms` alongside `@angular/common` and `@angular/core` as peer dependencies.
Widget remote builds write `remoteEntry.js` and assets to the stable path `dist/apps/widgets/<widget-name>/browser`, even when the remote lives under `apps/widgets/<domain>/<widget-group>/<widget-name>`, and the showcase host build writes to `dist/apps/showcase/browser`.
Widget-kit packages build to `dist/libs/widget-kit/<domain>`, and `libs/widget-frame` builds to `dist/libs/widget-frame`.
Keep generator templates and committed widget Rspack configs in sync with shared federation helpers and stable build output paths.
See [local-registry.md](./local-registry.md) for local publishing details.

## Checks and CI

The GitHub Actions workflow `.github/workflows/ci.yml` runs a `verify` job with:

```sh
npx nx run design-system-tokens:check-generated
npx nx run projects:check
npx nx run releases:check
npx nx run ports:check
npx nx run interop:check-docs
npm run docs:check
npm run test:tools
npx nx run-many -t lint
npm run lint:styles
npx nx run-many -t build --skip-nx-cache
```

`run-many` runs every project that defines the target when `-p` is omitted, so new projects are covered without editing the workflow.
The `e2e-plan` job computes affected suites with `tools/test-plan/plan-e2e.mjs`, and the `e2e` matrix job runs each selected root suite or widget-local `e2e` target with its own backend state file.
Shell and workbench changes select the suites that mount the shell; host bootstrap, shared runtime, shared test infrastructure, inventory and unknown changes select the full set; release, deployment and Storybook suites run on release changes, nightly schedules or manual dispatch.
Manual Showcase and Storybook deployments use separate `workflow_dispatch` workflows with `github-pages` and `production` environment options that run the same checks plus target and built-artifact tests before publishing; see [deployment.md](./deployment.md).

Use [workspace-commands.md](./workspace-commands.md) for local build, serve, test, lint, validation and generation commands.
Run the gateway, showcase, widget dev server and backend commands in separate terminals.

The workspace has no unit test targets for Angular components yet.
Node tooling tests run through `npm run test:tools` and the `test` targets on `local-widget-host`, `projects`, `test-plan`, `widget-plugin` and `docs`.
Storybook stories provide interactive component previews, and Playwright covers host and widget-remote flows.
The root Playwright specs are grouped by concern under `tests/`, including mobile portrait and landscape coverage in `tests/shell/mobile.spec.ts`.
Add unit, accessibility, mobile and end-to-end tests before treating component contracts as stable across many applications.
