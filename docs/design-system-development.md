# Design System Development

This document covers working on the design system packages and the workspace guards around them.

## Project layout

- `libs/design-system/tokens` is the framework-agnostic `@design-system/tokens` package.
- `libs/design-system/icons` is the framework-agnostic `@design-system/icons` package.
- `libs/design-system/ui` is the Angular `@design-system/ui` package.
- `libs/design-system/ui/forms` is the `@design-system/ui/forms` secondary entry point.
- `libs/design-system/ui/overlays` is the `@design-system/ui/overlays` secondary entry point.
- `libs/design-system/ui/layout` is the `@design-system/ui/layout` secondary entry point.
- `libs/design-system/ui/src/lib/core` contains the provider, service, config, and density directive.
- `libs/design-system/ui/src/lib/components` contains the primary components.
- `libs/design-system/ui/.storybook` contains Storybook configuration, preview providers, and preview styles.
- Each component has a colocated `*.stories.ts` file that renders it in Storybook.
- `apps/showcase` is the consumer application used to verify the design system end to end.

Primary and secondary entry points both compile through `ng-packagr` from `libs/design-system/ui/ng-package.json`.
Secondary entry points are detected through their own `ng-package.json` files under `forms`, `overlays`, and `layout`.
The UI TypeScript config includes all secondary entry point source folders.

## Token workflow

1. Edit `libs/design-system/tokens/tokens.json`.
2. Run `npx nx run design-system-tokens:generate`.
3. Review the updated `src/lib/generated/defaults.ts` and `tokens.css`.
4. Run `npx nx run design-system-tokens:check-generated` to confirm generated artifacts match the source.
5. Run the showcase and verify the density, theme, and contrast behavior.

The generator validates required theme sections, matching density scale keys, and non-empty colour token strings.
The generated files are committed so builds and applications do not need to run generation first.
Do not hand-edit generated defaults or static CSS.

## Adding or changing components

- Components are standalone and use `ChangeDetectionStrategy.OnPush`.
- Use signal `input()`, `output()`, and `model()` APIs.
- Keep templates and styles in separate `.html` and `.scss` files with relative `templateUrl` and `styleUrl`.
- Use existing semantic CSS custom properties instead of hardcoded colours and dimensions.
- Import token types from `@design-system/tokens` and icon types from `@design-system/icons`.
- Add the component to the correct public API file:
    - Primary components: `libs/design-system/ui/src/index.ts`.
    - Form controls: `libs/design-system/ui/forms/public-api.ts`.
    - Overlays: `libs/design-system/ui/overlays/public-api.ts`.
    - Layout primitives: `libs/design-system/ui/layout/public-api.ts`.
- Secondary entry point components can import primary symbols from `@design-system/ui`.
- Add or update the component's `*.stories.ts` file so Storybook covers its key states and variants.
- Add unit and interaction test coverage before relying on a component in many applications.

### Adding an icon

1. Add the definition to `libs/design-system/icons/src/lib/icons.ts`.
2. Keep the `paths` array and optional `viewBox` or `filled` properties on the definition.
3. Rely on the existing `DsIconRegistry` types and deep-frozen default export.
4. Prefer semantic names that are independent of a specific visual rendering.

## Storybook

Each component has a colocated `*.stories.ts` file that renders it in isolation.
Storybook configuration lives in `libs/design-system/ui/.storybook`, and the preview registers `provideDesignSystem({ density: "md" })` and includes the static token stylesheet.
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

| Source tag    | Allowed dependency tags                                         |
| ------------- | --------------------------------------------------------------- |
| `type:tokens` | `type:tokens`                                                   |
| `type:icons`  | `type:icons`                                                    |
| `type:ui`     | `type:ui`, `type:tokens`, `type:icons`                          |
| `type:app`    | `type:app`, `type:ui`, `type:tokens`, `type:icons`, `type:util` |

The workspace uses `scope:design-system` and `scope:showcase` tags in addition to the type tags.
Do not add Angular or UI imports to tokens or icons.
Do not add app imports to the design system packages.

## Release and publishing

`nx.json` defines a fixed release group named `design-system` containing:

- `design-system-tokens`
- `design-system-icons`
- `design-system`

The fixed relationship keeps token, icon, and Angular component versions aligned when releasing.
Each design system project has an `nx-release-publish` target and release manifest configuration.

Build outputs:

- `dist/libs/design-system/tokens` for `@design-system/tokens`.
- `dist/libs/design-system/icons` for `@design-system/icons`.
- `dist/libs/design-system/ui` for `@design-system/ui` and its secondary entry points.

The tokens build copies `tokens.css` and `tokens.json` into the package output.
The UI package declares `@design-system/tokens` and `@design-system/icons` as dependencies and allows them through `allowedNonPeerDependencies` in `libs/design-system/ui/ng-package.json`.
The UI package declares `@angular/forms` alongside `@angular/common` and `@angular/core` as peer dependencies.
See [local-registry.md](./local-registry.md) for local publishing details.

## Checks and CI

The GitHub Actions workflow `.github/workflows/ci.yml` runs:

```sh
npx nx run design-system-tokens:check-generated
npx nx run-many -t lint -p design-system-tokens,design-system-icons,design-system,showcase
npx nx run-many -t build -p design-system-tokens,design-system-icons,design-system,showcase --skip-nx-cache
```

Useful local commands:

```sh
npx nx run-many -t lint -p design-system-tokens,design-system-icons,design-system,showcase
npx nx run-many -t build -p design-system-tokens,design-system-icons,design-system,showcase --skip-nx-cache
npx nx serve showcase
npx nx graph
```

The workspace has no unit test or end-to-end test targets configured yet.
Storybook stories provide the current interactive component preview.
Add unit, accessibility, visual regression, and end-to-end tests before treating component contracts as stable across many applications.
