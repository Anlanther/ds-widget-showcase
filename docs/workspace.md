# Workspace

The repository is an Nx workspace for Angular libraries and applications, managed with npm.
It uses Nx 24, Angular 22.3, and TypeScript 6.

## Projects

Nx detects six projects:

- `nx-angular-repo` - the workspace root project, defined in `project.json`, which holds workspace-level targets such as `local-registry`.
- `design-system` - the publishable Angular component library in `libs/design-system/ui`, published as `@design-system/ui`.
- `design-system-tokens` - the framework-agnostic token library in `libs/design-system/tokens`, published as `@design-system/tokens`.
- `design-system-icons` - the framework-agnostic icon library in `libs/design-system/icons`, published as `@design-system/icons`.
- `date-service` - a publishable TypeScript date utility library in `libs/date-service`.
- `showcase` - an Angular application in `apps/showcase` built from the design system packages.

### design-system

`design-system` is published as the `@design-system/ui` npm package.
Its Angular component prefix is `ds`, and it exposes secondary entry points at `@design-system/ui/forms`, `@design-system/ui/overlays`, and `@design-system/ui/layout`.

Key paths:

- `libs/design-system/ui/src/index.ts` - primary public API entry point.
- `libs/design-system/ui/forms/`, `overlays/`, `layout/` - secondary entry points with their own `ng-package.json` and `public-api.ts`.
- `libs/design-system/ui/src/lib/core/` - design system provider, service, config, density directive.
- `libs/design-system/ui/src/lib/components/` - primary standalone components, each split into `.ts`, `.html`, `.scss`, and `.stories.ts` files.
- `libs/design-system/ui/.storybook/` - Storybook configuration, preview providers, and preview styles.
- `libs/design-system/ui/ng-package.json` - ng-packagr configuration.
- `tsconfig.base.json` - defines the `@design-system/ui` path aliases.
- `docs/design-system.md` - overview, package layout, quick start, and showcase application summary.
- `docs/design-system-tokens.md` - token source, generation, static CSS, runtime theming, and density behavior.
- `docs/design-system-components.md` - entry points, component inputs, outputs, and interaction behavior.
- `docs/design-system-development.md` - component and token workflows, Storybook, dependency boundaries, release configuration, and checks.

The library declares `@angular/forms` as a peer dependency and depends on `@design-system/tokens` and `@design-system/icons`.
Library builds use the `@nx/angular:package` executor and write output to `dist/libs/design-system/ui`.

### design-system-tokens

`design-system-tokens` is published as `@design-system/tokens`.
It owns the framework-agnostic token contract, density scales, generated defaults, static CSS variables, and token types.

Key paths:

- `libs/design-system/tokens/tokens.json` - source of truth for theme and density token values.
- `libs/design-system/tokens/scripts/generate.mjs` - generator for TS defaults and static CSS.
- `libs/design-system/tokens/src/lib/generated/defaults.ts` - generated default token objects.
- `libs/design-system/tokens/tokens.css` - generated static CSS custom properties.
- `libs/design-system/tokens/src/lib/css.ts` - runtime CSS generation for token overrides.

Use `npx nx run design-system-tokens:generate` after editing `tokens.json`.
Use `npx nx run design-system-tokens:check-generated` to verify generated artifacts in CI.
The build uses `@nx/js:tsc` and writes output to `dist/libs/design-system/tokens`.

### design-system-icons

`design-system-icons` is published as `@design-system/icons`.
It owns icon definition types and the built-in SVG icon registry.

Key paths:

- `libs/design-system/icons/src/lib/icons.ts` - icon types, built-in registry, and fallback icon.
- `libs/design-system/icons/src/index.ts` - public API entry point.

The build uses `@nx/js:tsc` and writes output to `dist/libs/design-system/icons`.

### showcase

`showcase` is an Angular application in `apps/showcase` that consumes components from `@design-system/ui`, `@design-system/ui/forms`, `@design-system/ui/overlays`, and `@design-system/ui/layout`.
It provides a top tab bar with a component size menu, per-tab workspace navigation, and configurable widgets.

Key paths:

- `apps/showcase/src/app/app.config.ts` - registers `provideDesignSystem({ density: 'md' })`.
- `apps/showcase/src/app/features/workbench/workbench.ts` - application shell and density state.
- `apps/showcase/src/app/features/workbench/workbench.data.ts` - tabs, workspaces, and widget definitions.
- `apps/showcase/src/app/features/workbench/widgets/` - widget components composed from library primitives, each split into `.ts`, `.html`, and `.scss` files.
- `apps/showcase/project.json` - includes the static token stylesheet before the app stylesheet.

The application build uses the `@angular/build:application` executor and writes output to `dist/apps/showcase`.

### date-service

`date-service` is published as the `@date-service/date-service` npm package.
It provides stateless static date utilities built on Luxon for general calendar operations and financial dates.

Key paths:

- `libs/date-service/src/index.ts` - public API entry point.
- `libs/date-service/src/lib/date-service.ts` - `DateService` static methods.
- `libs/date-service/src/lib/date-service.types.ts` - public option and convention types.
- `libs/date-service/src/lib/internal/helpers.ts` - internal parsing, calendar, and business day helpers.
- `libs/date-service/ng-package.json` - ng-packagr configuration.
- `tsconfig.base.json` - defines the `@date-service/date-service` path alias to `libs/date-service/src/index.ts`.
- `docs/date-service.md` - API overview and behavior conventions.

`luxon` is a peer dependency declared in `libs/date-service/package.json`.
Library builds use the `@nx/angular:package` executor and write output to `dist/libs/date-service`.

## Workspace configuration

- `nx.json` configures build caching, eslint target inference, Storybook plugin targets, release versioning, a fixed release group for the design system packages, and `scss` style defaults for generated Angular projects.
- `eslint.config.mjs` configures `@nx/enforce-module-boundaries` with constraints for `type:tokens`, `type:icons`, `type:ui`, and `type:app`.
- `.github/instructions/` holds the project's coding guidelines, including `angular-instructions.md` for Angular and TypeScript and `nx-instructions.md` for Nx.
- `.agents/skills/` holds local agent skills for docs, README, E2E test setup, skill authoring, and instruction authoring.

## Common commands

Build the framework-agnostic design system packages:

```sh
npx nx build design-system-tokens
npx nx build design-system-icons
```

Build the design system component library:

```sh
npx nx build design-system
```

Build the date service library:

```sh
npx nx build date-service
```

Build the showcase application:

```sh
npx nx build showcase
```

Serve the showcase application:

```sh
npx nx serve showcase
```

Start Storybook for the design system:

```sh
npx nx run design-system:storybook
```

Build the static Storybook:

```sh
npx nx run design-system:build-storybook
```

Start the local package registry:

```sh
npx nx run local-registry
```

Lint projects:

```sh
npx nx run-many -t lint -p design-system-tokens,design-system-icons,design-system,showcase
```

Regenerate tokens after editing `tokens.json`:

```sh
npx nx run design-system-tokens:generate
```

Verify generated token artifacts:

```sh
npx nx run design-system-tokens:check-generated
```

Show project details:

```sh
npx nx show project design-system
```

Explore the project graph:

```sh
npx nx graph
```

Generate a new Angular library:

```sh
npx nx g @nx/angular:lib my-lib
```
