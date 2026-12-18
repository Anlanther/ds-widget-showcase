# Workspace

The repository is an Nx workspace for Angular libraries and applications, managed with npm.
It uses Nx 24, Angular 22.3, and TypeScript 6.

## Projects

Nx detects twenty-three projects:

- `nx-angular-repo` - the workspace root project, defined in `project.json`, which holds workspace-level targets such as `local-registry`.
- `design-system` - the publishable Angular core and primitives library in `libs/design-system/ui`, published as `@design-system/ui`.
- `design-system-navigation` - the Angular navigation component library in `libs/design-system/navigation`, published as `@design-system/navigation`.
- `design-system-forms` - the Angular form component library in `libs/design-system/forms`, published as `@design-system/forms`.
- `design-system-overlays` - the Angular overlay component library in `libs/design-system/overlays`, published as `@design-system/overlays`.
- `design-system-layout` - the Angular layout component library in `libs/design-system/layout`, published as `@design-system/layout`.
- `design-system-data` - the Angular data component library in `libs/design-system/data`, published as `@design-system/data`.
- `design-system-disclosure` - the Angular disclosure component library in `libs/design-system/disclosure`, published as `@design-system/disclosure`.
- `design-system-pickers` - the Angular picker component library in `libs/design-system/pickers`, published as `@design-system/pickers`.
- `design-system-tokens` - the framework-agnostic token library in `libs/design-system/tokens`, published as `@design-system/tokens`, hosting the `indigo-slate`, `amber-sand`, and `sage-mist` token libraries with light and dark palettes.
- `design-system-icons` - the framework-agnostic icon library in `libs/design-system/icons`, published as `@design-system/icons`.
- `date-service` - a publishable TypeScript date utility library in `libs/date-service`.
- `widgets-activity-widget` - the activity showcase widget library in `libs/widgets/activity-widget`, published as `@widgets/activity-widget`.
- `widgets-controls-widget` - the controls showcase widget library in `libs/widgets/controls-widget`, published as `@widgets/controls-widget`.
- `widgets-goals-widget` - the goals showcase widget library in `libs/widgets/goals-widget`, published as `@widgets/goals-widget`.
- `widgets-settings-widget` - the settings showcase widget library in `libs/widgets/settings-widget`, published as `@widgets/settings-widget`.
- `widgets-showcase-widget` - the showcase widget library in `libs/widgets/showcase-widget`, published as `@widgets/showcase-widget`.
- `widgets-stats-widget` - the stats showcase widget library in `libs/widgets/stats-widget`, published as `@widgets/stats-widget`.
- `widgets-surface-lab-widget` - the surface lab showcase widget library in `libs/widgets/surface-lab-widget`, published as `@widgets/surface-lab-widget`.
- `widgets-team-widget` - the team showcase widget library in `libs/widgets/team-widget`, published as `@widgets/team-widget`.
- `widgets-token-preview-widget` - the token preview showcase widget library in `libs/widgets/token-preview-widget`, published as `@widgets/token-preview-widget`.
- `widget-plugin` - the local Nx plugin in `tools/widget-plugin` with the `@workspace/widget-plugin:widget-library` generator.
- `showcase` - an Angular application in `apps/showcase` built from the design system packages.

### design-system component libraries

Each Angular component family has its own Nx library, npm package, `project.json`, `ng-package.json`, `src/index.ts`, `README.md`, and `docs/` folder.
All design system component libraries use the `ds` Angular component prefix, depend on `@design-system/tokens` and `@design-system/ui`, and build output to `dist/libs/design-system/<package>`.

| Project                    | Location                        | Package                     | Contents                                                |
| -------------------------- | ------------------------------- | --------------------------- | ------------------------------------------------------- |
| `design-system`            | `libs/design-system/ui`         | `@design-system/ui`         | Provider, service, density directive, and primitives.   |
| `design-system-navigation` | `libs/design-system/navigation` | `@design-system/navigation` | Lists, navigation lists, tabs, tab bars, and steppers.  |
| `design-system-forms`      | `libs/design-system/forms`      | `@design-system/forms`      | Form controls and inputs.                               |
| `design-system-overlays`   | `libs/design-system/overlays`   | `@design-system/overlays`   | Menus, dialogs, bottom sheets, snackbars, and tooltips. |
| `design-system-layout`     | `libs/design-system/layout`     | `@design-system/layout`     | Dividers, toolbars, grid lists, and sidenavs.           |
| `design-system-data`       | `libs/design-system/data`       | `@design-system/data`       | Sort headers, tables, and paginators.                   |
| `design-system-disclosure` | `libs/design-system/disclosure` | `@design-system/disclosure` | Accordions and expansion panels.                        |
| `design-system-pickers`    | `libs/design-system/pickers`    | `@design-system/pickers`    | Date and time pickers.                                  |

Key paths:

- `libs/design-system/ui/src/lib/core/` - design system provider, service, config, density directive.
- `libs/design-system/ui/src/lib/components/` - foundational standalone components, each split into `.ts`, `.html`, `.scss`, and `.stories.ts` files.
- `libs/design-system/ui/.storybook/` - Storybook configuration, preview providers, and preview styles for every design system package.
- `tsconfig.base.json` - defines the `@design-system/*` path aliases.
- `libs/design-system/ui/docs/` - shared component conventions and `@design-system/ui` component docs.
- Each component package's `docs/` folder - package documentation index and component docs.
- `libs/design-system/tokens/docs/` - token documentation.
- `docs/design-system.md` - overview, package layout, quick start, and showcase application summary.
- `docs/design-system-development.md` - component and token workflows, Storybook, dependency boundaries, release configuration, and checks.

The form and picker libraries declare `@angular/forms` as a peer dependency.
Component library builds use the `@nx/angular:package` executor.

### design-system-tokens

`design-system-tokens` is published as `@design-system/tokens`.
It owns the framework-agnostic token contract, named token libraries with light and dark palettes, shared density scales, generated defaults, static CSS variables, and token types.

Key paths:

- `libs/design-system/tokens/themes/` - source files for the `indigo-slate`, `amber-sand`, and `sage-mist` token libraries.
- `libs/design-system/tokens/density.json` - source of truth for shared density token values.
- `libs/design-system/tokens/scripts/generate.mjs` - generator for typed token libraries and static CSS.
- `libs/design-system/tokens/src/lib/generated/themes.ts` - generated token library definitions and default token objects.
- `libs/design-system/tokens/tokens.css` - generated static CSS custom properties for every token library, color scheme, and density.
- `libs/design-system/tokens/src/lib/css.ts` - runtime CSS generation for token overrides.
- `libs/design-system/tokens/docs/design-system-tokens.md` - token source, generation, static CSS, runtime theming, and density behavior.

Use `npx nx run design-system-tokens:generate` after editing token library or density sources.
Use `npx nx run design-system-tokens:check-generated` to verify generated artifacts in CI.
The build uses `@nx/js:tsc` and writes output to `dist/libs/design-system/tokens`.

### design-system-icons

`design-system-icons` is published as `@design-system/icons`.
It owns icon definition types and the built-in SVG icon registry.

Key paths:

- `libs/design-system/icons/src/lib/icons.ts` - icon types, built-in registry, and fallback icon.
- `libs/design-system/icons/src/index.ts` - public API entry point.

The build uses `@nx/js:tsc` and writes output to `dist/libs/design-system/icons`.

### widgets

Each showcase widget is its own Angular library under `libs/widgets/<widget-name>` and is published as `@widgets/<widget-name>`.
Each library has `project.json`, `package.json`, `ng-package.json`, `src/index.ts`, `README.md`, and `docs/` folders, and keeps its component, models, and constants under `src/lib/components/`, `src/lib/models/`, and `src/lib/constants/`.
Build output goes to `dist/libs/widgets/<widget-name>`.

Key paths:

- `libs/widgets/<widget-name>/src/lib/components/` - widget component split into `.ts`, `.html`, and `.scss` files.
- `libs/widgets/<widget-name>/src/lib/models/` - widget domain interfaces, types, and guards.
- `libs/widgets/<widget-name>/src/lib/constants/` - widget presets, options, defaults, and keys.
- `tsconfig.base.json` - defines the `@widgets/*` path aliases.

The `type:widget` ESLint tag allows widget libraries to depend on `type:widget`, `type:ui`, `type:tokens`, `type:icons`, and `type:util` libraries.

Create a widget library with the local generator:

```sh
npx nx g @workspace/widget-plugin:widget-library notes-widget
```

### showcase

`showcase` is an Angular application in `apps/showcase` that consumes components from the design system packages, including `@design-system/ui`, `@design-system/navigation`, `@design-system/forms`, `@design-system/overlays`, and `@design-system/layout`, plus the widget libraries from `@widgets/*`.
It provides a top tab bar with token library, light/dark mode, and component size controls, per-tab workspace navigation, and configurable widgets.

Key paths:

- `apps/showcase/src/app/app.config.ts` - registers `provideDesignSystem({ colorScheme, density: 'md' })` and restores the stored light/dark preference.
- `apps/showcase/src/app/features/workbench/workbench.ts` - application shell, top bar toggle, and density menu state.
- `apps/showcase/src/app/features/workbench/workbench.data.ts` - tabs, workspaces, and widget definitions.
- `apps/showcase/project.json` - includes the static token stylesheet before the app stylesheet.
- `apps/showcase/docs/index.md` - package docs index, including top bar controls and widget token configuration.

The application build uses the `@angular/build:application` executor and writes output to `dist/apps/showcase`.

### date-service

`date-service` is published as the `@date-service/date-service` npm package.
It provides stateless static date utilities built on Luxon for general calendar operations and financial dates.

Key paths:

- `libs/date-service/src/index.ts` - public API entry point.
- `libs/date-service/src/lib/date-service.ts` - public `DateService` aggregate with tenor, schedule, and day count methods.
- `libs/date-service/src/lib/date-service.types.ts` - public option and convention types.
- `libs/date-service/src/lib/internal/calendar-date-service.ts` - creation, parsing, conversion, formatting, comparison, and selection methods.
- `libs/date-service/src/lib/internal/calendar-math-date-service.ts` - calendar arithmetic, boundaries, inspection, differences, and ranges.
- `libs/date-service/src/lib/internal/business-day-date-service.ts` - holiday and business day methods.
- `libs/date-service/src/lib/internal/day-count.ts` and `tenor.ts` - day count and tenor parsing helpers.
- `libs/date-service/src/lib/internal/helpers.ts` - shared internal parsing, calendar, and business day helpers.
- `libs/date-service/ng-package.json` - ng-packagr configuration.
- `tsconfig.base.json` - defines the `@date-service/date-service` path alias to `libs/date-service/src/index.ts`.
- `libs/date-service/docs/date-service.md` - API overview and behavior conventions.

`luxon` is a peer dependency declared in `libs/date-service/package.json`.
Library builds use the `@nx/angular:package` executor and write output to `dist/libs/date-service`.

## Workspace configuration

- `nx.json` configures build caching, eslint target inference, Storybook plugin targets, release versioning, a fixed release group for the design system packages, and `scss` style defaults for generated Angular projects.
- `eslint.config.mjs` configures `@nx/enforce-module-boundaries` with constraints for `type:tokens`, `type:icons`, `type:ui`, `type:widget`, and `type:app`.
- `.github/instructions/` holds the project's coding guidelines, including Angular, Nx, React, Flutter, and Python instructions.
- `.agents/skills/` holds local agent skills for design system components, widgets, docs, README, E2E test setup, skill authoring, and instruction authoring.

## Common commands

Build the framework-agnostic design system packages:

```sh
npx nx build design-system-tokens
npx nx build design-system-icons
```

Build the design system component libraries:

```sh
npx nx build design-system
npx nx build design-system-navigation
npx nx build design-system-forms
npx nx build design-system-overlays
npx nx build design-system-layout
npx nx build design-system-data
npx nx build design-system-disclosure
npx nx build design-system-pickers
```

Build the date service library:

```sh
npx nx build date-service
```

Build a widget library:

```sh
npx nx build widgets-stats-widget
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
npx nx run-many -t lint -p design-system-tokens,design-system-icons,design-system,design-system-navigation,design-system-forms,design-system-overlays,design-system-layout,design-system-data,design-system-disclosure,design-system-pickers,widgets-activity-widget,widgets-controls-widget,widgets-goals-widget,widgets-settings-widget,widgets-showcase-widget,widgets-stats-widget,widgets-surface-lab-widget,widgets-team-widget,widgets-token-preview-widget,showcase
```

Regenerate tokens after editing token library or density sources:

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
