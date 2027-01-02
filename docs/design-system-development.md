# Design System Development

This document covers working on the design system packages and the workspace guards around them.

Package responsibilities and the dependency graph live in [design-system.md](./design-system.md).
Project names, locations, key paths, generation commands, and build outputs live in [design-system-packages.md](./workspace-projects/design-system-packages.md).

## Folder conventions

- Each component family folder under `libs/design-system/<package>/src/lib/<component-family>/` keeps its internal subcomponents in a `components/` folder, one folder per subcomponent with colocated `.html` and `.scss` files.
- Keep utility files in a `utils/` folder inside the component family or feature folder, grouped by category or concept into focused `*.utils.ts` files, never beside the component; keep significant constants in a `constants/` folder, one file per concern (`*.constants.ts`).
- `libs/design-system/ui/.storybook` contains the workspace Storybook configuration, preview providers, and preview styles; see [storybook.md](./storybook.md).
- Each component package compiles through `ng-packagr` from its own `ng-package.json`, imports other packages by package name through `tsconfig.base.json` aliases, declares them as dependencies in its `package.json`, and never deep-imports another package's source files.
- `tools/module-federation` contains the shared singleton runtime config in `shared.ts` and the Rspack federation overrides in `rspack.ts` used by the host and widget remotes.
- `tools/widget-plugin` is the local Nx plugin with the `widget-library` generator used to create nested widget remotes; the generator requires a registered `--project`, reads the ownership record and widget inventory, and does not edit host manifest or `implicitDependencies` files.
- `apps/showcase` verifies the design system end to end; widget remotes compose design system components under `apps/widgets/<domain>/<widget-group>/<widget-name>`; see [repository-structure.md](./repository-structure.md) and [shared-widget-components.md](./shared-widget-components.md).

## Token workflow

1. Edit a token library in `libs/design-system/tokens/themes/`, for example `indigo-slate.json`, `ember-clay.json`, or `teal-pine.json`, including its `dark` overrides and its `accents` and `dark.accents` palettes.
2. Edit `libs/design-system/tokens/density.json` when changing shared density scales, including `accentWidth`.
3. Run `npx nx run design-system-tokens:generate`.
4. Review the updated `libs/design-system/tokens/src/lib/generated/themes/` files and `libs/design-system/tokens/tokens.css`.
5. Run `npx nx run design-system-tokens:check-generated` to confirm generated artifacts match the source.
6. Start the local backend with `npx nx run local-backend:serve`, serve the showcase host with one or more widget remotes that display tokens, for example `npx nx run-many -t serve -p showcase widgets-send-message`, and verify the density, token libraries, light and dark mode, accent tones, and contrast behavior.

The generator validates required theme sections, matching keys across every token library, matching `dark` override keys, matching density scale keys, kebab-case accent keys, valid accent colour values, and non-empty colour token strings in both schemes.
Generated files are committed so builds and applications do not run generation first, and generated token libraries and static CSS are never hand-edited.
See [design-system-tokens.md](../libs/design-system/tokens/docs/design-system-tokens.md) for token source files, generated outputs, and runtime theming.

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
- Add the component to the owning package's `src/index.ts` public API file, for example `libs/design-system/ui/src/index.ts` or `libs/design-system/forms/src/index.ts`.
- Component packages import foundational symbols from `@design-system/ui`; form and picker packages may import overlay infrastructure from `@design-system/overlays`, and the tree package imports `DsInput` from `@design-system/forms` for inline rename editing.
- Create a new component package when a family needs independent ownership or build boundaries; do not add secondary entry points to an existing package.
- Register every new `@design-system/<domain>`, `@widget-kit/<domain>`, service, interop, shared-state, or widget-frame package that the host and remotes both import in `createSharedConfig()` in `tools/module-federation/shared.ts` so the showcase host and widget remotes share one singleton instance.
- Add or update the component's `*.stories.ts` file so Storybook covers its key states and variants; follow [storybook.md](./storybook.md).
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

The workspace Storybook catalog, addons, autodocs, Actions, widget `storybook/` folders, shared widget story helper, preview presets, port, static output path, and validation commands are documented in [storybook.md](./storybook.md).
Design system and widget-kit component stories set `parameters.docs.description.component` with a short description followed by the `### When to use`, `### When not to use`, `### How to use`, and `### Related` headings; `npm run storybook:docs:check` validates those headings, widget-kit component story coverage and titles, the widget story and docs conventions, and catalog overview page coverage.
Accent changes should be verified in Storybook with multiple configured accent keys, the neutral fallback, and the no-accent default across every token library, light and dark schemes, and all densities.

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
Widget remotes and domain-owned service libraries also carry one `project:<id>` and one `domain:<id>` tag validated by `npx nx run projects:check`; these classify ownership and are not import constraints, so public libraries stay importable across domains while remotes cannot import another remote or the host; see [domain-ownership.md](../configuration/docs/domain-ownership.md).
Shared widget-kit packages are recorded in the owning project's `sharedPackages` registry entry and registered in `createSharedConfig()`; see [widget-kit-library-setup.md](./widget-kit-library-setup.md#shared-package-registry-records).
Do not add Angular or UI imports to tokens, styles, or icons, and do not add app imports to the design system packages.
`type:styles` libraries expose Sass files consumed through `stylePreprocessorOptions.includePaths` or `lib.styleIncludePaths`; ESLint module boundaries do not inspect those Sass imports, so keep Sass entry points documented and linted.

## Release and publishing

`nx.json` defines a fixed release group named `design-system` containing all 13 design system projects: `design-system-tokens`, `design-system-styles`, `design-system-icons`, `design-system` (`@design-system/ui`), and the nine `design-system-<family>` component projects (navigation, forms, overlays, layout, data, disclosure, pickers, pipes, tree).
The fixed relationship keeps token, icon, and Angular component package versions aligned when releasing.
Each design system project has an `nx-release-publish` target and release manifest configuration.
Workspace libraries such as widget-kit packages, `libs/widget-frame`, `libs/interop`, `libs/shared-state`, and `libs/testing-utils` are not part of the `design-system` release group; add release configuration and `docs/local-registry.md` updates only when publishing is explicitly decided.

Build outputs:

Every design system package builds to `dist/libs/design-system/<package>`; see [design-system-packages.md](./workspace-projects/design-system-packages.md).
The tokens build also copies `tokens.css`, `base.css`, `density.json`, and the `themes/` token library sources and CSS files into the package output.
Each component package declares its `@design-system/*` dependencies and lists them in `allowedNonPeerDependencies` in its `ng-package.json`.

- Widget-kit packages build to `dist/libs/widget-kit/<domain>`, `libs/widget-frame` builds to `dist/libs/widget-frame`, and the showcase host builds to `dist/apps/showcase/browser`; see [repository-structure.md](./repository-structure.md) and [module-federation.md](../apps/showcase/docs/module-federation.md).
- Keep generator templates and committed widget Rspack configs in sync with shared federation helpers and stable widget remote build output paths.
- See [local-registry.md](./local-registry.md) for local publishing details.

## Checks and CI

The GitHub Actions workflow `.github/workflows/ci.yml` runs a `verify` job with:

```sh
npx nx run design-system-tokens:check-generated
npx nx run projects:check
npx nx run releases:check
npx nx run ports:check
npx nx run interop:check-docs
npx nx run docs:check
npm run storybook:docs:check
npm run test:tools
npx nx run-many -t lint
npm run lint:styles
npx nx run-many -t build --skip-nx-cache
```

`run-many` runs every project that defines the target when `-p` is omitted, so new projects are covered without editing the workflow.
The `e2e-plan` job computes affected suites with `tools/test-plan/plan-e2e.mjs`, and the `e2e` matrix job runs each selected root suite or widget-local `e2e` target with its own backend state file.
Shell and workbench changes select the suites that mount the shell; host bootstrap, shared runtime, shared test infrastructure, inventory, and unknown changes select the full set; release, deployment, and Storybook suites run on release changes, nightly schedules, or manual dispatch.
Manual Showcase and Storybook deployments use separate `workflow_dispatch` workflows with `github-pages` and `production` environment options that run the same checks plus target and built-artifact tests before publishing; see [deployment.md](./deployment.md).

Use [workspace-commands.md](./workspace-commands.md) for local build, serve, test, lint, validation, and generation commands.
Run the gateway, showcase, widget dev server, and backend commands in separate terminals.

The workspace has no unit test targets for Angular components yet.
Node tooling tests run through `npm run test:tools` and the `test` targets on `local-widget-host`, `projects`, `test-plan`, `widget-plugin`, `docs`, and `storybook-docs`.
Storybook stories provide interactive component previews and Playwright covers host and widget-remote flows, including mobile portrait and landscape coverage in `tests/shell/mobile.spec.ts`; see [testing.md](./testing.md).
Add unit, accessibility, mobile, and end-to-end tests before treating component contracts as stable across many applications.
