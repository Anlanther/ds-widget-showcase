# Design System Development

This document covers working on the design system packages and the workspace guards around them.

## Project layout

- `libs/design-system/tokens` is the framework-agnostic `@design-system/tokens` package with named token libraries and light/dark palettes in `themes/`.
- `libs/design-system/icons` is the framework-agnostic `@design-system/icons` package.
- `libs/design-system/ui` is the Angular `@design-system/ui` package for the provider, service, density directive, and foundational primitives.
- `libs/design-system/navigation` is the Angular `@design-system/navigation` package for navigation lists, tabs, tab bars, lists, and steppers.
- `libs/design-system/forms` is the Angular `@design-system/forms` package for form controls.
- `libs/design-system/overlays` is the Angular `@design-system/overlays` package for overlays and shared overlay infrastructure.
- `libs/design-system/layout` is the Angular `@design-system/layout` package for layout primitives.
- `libs/design-system/data` is the Angular `@design-system/data` package for data components.
- `libs/design-system/disclosure` is the Angular `@design-system/disclosure` package for accordions and expansion panels.
- `libs/design-system/pickers` is the Angular `@design-system/pickers` package for date and time pickers.
- `libs/design-system/ui/src/lib/core` contains the provider, service, config, and density directive.
- `libs/design-system/ui/src/lib/components` contains the foundational primitives.
- `libs/design-system/ui/.storybook` contains Storybook configuration, preview providers, and preview styles.
- Each component package has its own `project.json`, `package.json`, `ng-package.json`, TypeScript configs, `src/index.ts`, `README.md`, and `docs/` folder.
- Components are previewed through colocated `*.stories.ts` files in Storybook.
- `apps/widgets/<widget-name>` is an independently deployable Module Federation remote application that composes design system components and exposes `./Widget`.
- `tools/module-federation` contains the shared singleton runtime config in `shared.ts` and Rspack federation overrides in `rspack.ts` used by the host and widget remotes.
- `tools/widget-plugin` is the local Nx plugin with the `widget-library` generator used to create widget remotes.
- `apps/showcase` is the Module Federation host application used to verify the design system end to end.

Each component package compiles through `ng-packagr` from its own `ng-package.json`.
Component packages import each other by package name through `tsconfig.base.json` aliases and declare those packages as dependencies in their `package.json`.
No package deep-imports another package's source files.

## Token workflow

1. Edit a token library in `libs/design-system/tokens/themes/`, for example `indigo-slate.json`, `amber-sand.json`, or `sage-mist.json`, including its `dark` overrides.
2. Edit `libs/design-system/tokens/density.json` when changing shared density scales.
3. Run `npx nx run design-system-tokens:generate`.
4. Review the updated `src/lib/generated/themes.ts` and `tokens.css`.
5. Run `npx nx run design-system-tokens:check-generated` to confirm generated artifacts match the source.
6. Serve the showcase host with one or more widget remotes that display tokens, for example `npx nx run-many -t serve -p showcase widgets-token-preview-widget`, and verify the density, token libraries, light and dark mode, and contrast behavior.

The generator validates required theme sections, matching keys across every token library, matching `dark` override keys, matching density scale keys, and non-empty colour token strings in both schemes.
The generated files are committed so builds and applications do not need to run generation first.
Do not hand-edit generated token libraries or static CSS.

## Adding or changing components

- Components are standalone and use the default `OnPush` change detection.
- Use signal `input()`, `output()`, and `model()` APIs.
- Keep templates and styles in separate `.html` and `.scss` files with relative `templateUrl` and `styleUrl`.
- Use existing semantic CSS custom properties instead of hardcoded colours and dimensions.
- Import token types from `@design-system/tokens` and icon types from `@design-system/icons`.
- Consume semantic token CSS custom properties only; components must render correctly with every token library in `DS_THEMES` and with both light and dark schemes.
- Add the component to the owning package's public API file:
    - Core and foundational primitives: `libs/design-system/ui/src/index.ts`.
    - Navigation components: `libs/design-system/navigation/src/index.ts`.
    - Form controls: `libs/design-system/forms/src/index.ts`.
    - Overlays: `libs/design-system/overlays/src/index.ts`.
    - Layout primitives: `libs/design-system/layout/src/index.ts`.
    - Data components: `libs/design-system/data/src/index.ts`.
    - Disclosure components: `libs/design-system/disclosure/src/index.ts`.
    - Picker components: `libs/design-system/pickers/src/index.ts`.
- Component packages import foundational symbols from `@design-system/ui`, and form/picker packages may import overlay infrastructure from `@design-system/overlays`.
- Create a new component package when a family needs independent ownership or build boundaries; do not add secondary entry points to an existing package.
- Add every new `@design-system/<domain>` package to `createSharedConfig()` in `tools/module-federation/shared.ts` so the showcase host and widget remotes share one singleton instance.
- Add or update the component's `*.stories.ts` file so Storybook covers its key states and variants.
- Verify component changes used by remote widgets by serving showcase with the relevant widget remotes; serving showcase alone renders the host shell but widget slots report remote load errors.
- Add unit and interaction test coverage before relying on a component in many applications.

### Adding an icon

1. Add the definition to `libs/design-system/icons/src/lib/icons.ts`.
2. Keep the `paths` array and optional `viewBox` or `filled` properties on the definition.
3. Rely on the existing `DsIconRegistry` types and deep-frozen default export.
4. Prefer semantic names that are independent of a specific visual rendering.

## Storybook

Components are previewed through colocated `*.stories.ts` files in Storybook.
Storybook configuration lives in `libs/design-system/ui/.storybook` and discovers stories from every design system component package.
The preview registers `provideDesignSystem({ density: "md" })` and includes the static token stylesheet with all token libraries.
Start the component catalog:

```sh
npx nx run design-system:storybook
```

Build the static Storybook:

```sh
npx nx run design-system:build-storybook
```

The static output is written to `dist/storybook/design-system`.

## Dependency boundaries

Nx project tags enforce the dependency graph through `@nx/enforce-module-boundaries` in `eslint.config.mjs`.

| Source tag    | Allowed dependency tags                                                        |
| ------------- | ------------------------------------------------------------------------------ |
| `type:tokens` | `type:tokens`                                                                  |
| `type:icons`  | `type:icons`                                                                   |
| `type:ui`     | `type:ui`, `type:tokens`, `type:icons`, `type:util`                            |
| `type:widget` | `type:widget`, `type:ui`, `type:tokens`, `type:icons`, `type:util`             |
| `type:app`    | `type:app`, `type:widget`, `type:ui`, `type:tokens`, `type:icons`, `type:util` |

The workspace uses `scope:design-system`, `scope:widgets`, and `scope:showcase` tags in addition to the type tags.
Do not add Angular or UI imports to tokens or icons.
Do not add app imports to the design system packages.

## Release and publishing

`nx.json` defines a fixed release group named `design-system` containing:

- `design-system-tokens`
- `design-system-icons`
- `design-system`
- `design-system-navigation`
- `design-system-forms`
- `design-system-overlays`
- `design-system-layout`
- `design-system-data`
- `design-system-disclosure`
- `design-system-pickers`

The fixed relationship keeps token, icon, and Angular component package versions aligned when releasing.
Each design system project has an `nx-release-publish` target and release manifest configuration.

Build outputs:

- `dist/libs/design-system/tokens` for `@design-system/tokens`.
- `dist/libs/design-system/icons` for `@design-system/icons`.
- `dist/libs/design-system/ui` for `@design-system/ui`.
- `dist/libs/design-system/navigation` for `@design-system/navigation`.
- `dist/libs/design-system/forms` for `@design-system/forms`.
- `dist/libs/design-system/overlays` for `@design-system/overlays`.
- `dist/libs/design-system/layout` for `@design-system/layout`.
- `dist/libs/design-system/data` for `@design-system/data`.
- `dist/libs/design-system/disclosure` for `@design-system/disclosure`.
- `dist/libs/design-system/pickers` for `@design-system/pickers`.

The tokens build copies `tokens.css`, `density.json`, and the `themes/` token library sources into the package output.
Each component package declares its `@design-system/*` dependencies and lists them in `allowedNonPeerDependencies` in its `ng-package.json`.
The form and picker packages declare `@angular/forms` alongside `@angular/common` and `@angular/core` as peer dependencies.
Widget remote builds write `remoteEntry.js` and assets to `dist/apps/widgets/<widget-name>/browser`, and the showcase host build writes to `dist/apps/showcase/browser`.
See [local-registry.md](./local-registry.md) for local publishing details.

## Checks and CI

The GitHub Actions workflow `.github/workflows/ci.yml` runs:

```sh
npx nx run design-system-tokens:check-generated
npx nx run-many -t lint -p design-system-tokens,design-system-icons,design-system,design-system-navigation,design-system-forms,design-system-overlays,design-system-layout,design-system-data,design-system-disclosure,design-system-pickers,widget-plugin,widgets-activity-widget,widgets-controls-widget,widgets-goals-widget,widgets-settings-widget,widgets-showcase-widget,widgets-stats-widget,widgets-surface-lab-widget,widgets-team-widget,widgets-token-preview-widget,showcase
npx nx run-many -t build -p design-system-tokens,design-system-icons,design-system,design-system-navigation,design-system-forms,design-system-overlays,design-system-layout,design-system-data,design-system-disclosure,design-system-pickers,widget-plugin,widgets-activity-widget,widgets-controls-widget,widgets-goals-widget,widgets-settings-widget,widgets-showcase-widget,widgets-stats-widget,widgets-surface-lab-widget,widgets-team-widget,widgets-token-preview-widget,showcase --skip-nx-cache
```

Useful local commands:

```sh
npx nx run-many -t lint -p design-system-tokens,design-system-icons,design-system,design-system-navigation,design-system-forms,design-system-overlays,design-system-layout,design-system-data,design-system-disclosure,design-system-pickers,widget-plugin,widgets-activity-widget,widgets-controls-widget,widgets-goals-widget,widgets-settings-widget,widgets-showcase-widget,widgets-stats-widget,widgets-surface-lab-widget,widgets-team-widget,widgets-token-preview-widget,showcase
npx nx run-many -t build -p design-system-tokens,design-system-icons,design-system,design-system-navigation,design-system-forms,design-system-overlays,design-system-layout,design-system-data,design-system-disclosure,design-system-pickers,widget-plugin,widgets-activity-widget,widgets-controls-widget,widgets-goals-widget,widgets-settings-widget,widgets-showcase-widget,widgets-stats-widget,widgets-surface-lab-widget,widgets-team-widget,widgets-token-preview-widget,showcase --skip-nx-cache
npx nx run-many -t serve -p showcase widgets-stats-widget
npx nx graph
```

The workspace has no unit test or end-to-end test targets configured yet.
Storybook stories provide the current interactive component preview.
Add unit, accessibility, visual regression, and end-to-end tests before treating component contracts as stable across many applications.
