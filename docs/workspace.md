# Workspace

The repository is an Nx workspace for Angular libraries and applications, managed with npm.
It uses Nx 24, Angular 22.3, and TypeScript 6.

## Projects

Nx detects forty-six projects:

- `nx-angular-repo` - the workspace root project, defined in `project.json`, which holds workspace-level targets such as `local-registry`.
- `design-system` - the publishable Angular core and primitives library in `libs/design-system/ui`, published as `@design-system/ui`.
- `design-system-navigation` - the Angular navigation component library in `libs/design-system/navigation`, published as `@design-system/navigation`.
- `design-system-forms` - the Angular form component library in `libs/design-system/forms`, published as `@design-system/forms`.
- `design-system-overlays` - the Angular overlay component library in `libs/design-system/overlays`, published as `@design-system/overlays`.
- `design-system-layout` - the Angular layout component library in `libs/design-system/layout`, published as `@design-system/layout`.
- `design-system-data` - the Angular data component library in `libs/design-system/data`, published as `@design-system/data`.
- `design-system-disclosure` - the Angular disclosure component library in `libs/design-system/disclosure`, published as `@design-system/disclosure`.
- `design-system-pickers` - the Angular picker component library in `libs/design-system/pickers`, published as `@design-system/pickers`.
- `design-system-pipes` - the Angular shared pipes library in `libs/design-system/pipes`, published as `@design-system/pipes`.
- `design-system-tree` - the Angular tree component library in `libs/design-system/tree`, published as `@design-system/tree`.
- `design-system-tokens` - the framework-agnostic token library in `libs/design-system/tokens`, published as `@design-system/tokens`, hosting the `indigo-slate`, `amber-sand`, and `sage-mist` token libraries with light and dark palettes.
- `design-system-styles` - the framework-agnostic Sass helper library in `libs/design-system/styles`, published as `@design-system/styles`.
- `design-system-icons` - the framework-agnostic icon library in `libs/design-system/icons`, published as `@design-system/icons`.
- `date-service` - a publishable TypeScript date utility library in `libs/date-service`, published as `@date-service/date-service`; all workspace date and time logic goes through it.
- `order-service` - the mock async order data service library in `libs/order-service`, published as `@order-service/order-service`.
- `chat-service` - the mock streaming chat service library in `libs/chat-service`, published as `@chat-service/chat-service`.
- `instrument-service` - the mock async instrument reference and market data service library in `libs/instrument-service`, published as `@instrument-service/instrument-service`.
- `research-service` - the issuer-research domain mock async credit ratings service library in `libs/research-service`, published as `@research-service/research-service` and tagged `project:issuer-research` and `domain:investment-research`.
- `portfolio-service` - the portfolio-exposure domain mock async exposure service library in `libs/portfolio-service`, published as `@portfolio-service/portfolio-service` and tagged `project:portfolio-exposure` and `domain:portfolio-management`.
- `user-directory-service` - the mock async user and team directory service library in `libs/user-directory-service`, published as `@user-directory-service/user-directory-service`.
- `interop` - the typed widget messaging, app channel, and host command library in `libs/interop`, packaged as `@interop/interop`.
- `shared-state` - the shared widget contract and cross-remote state library in `libs/shared-state`, packaged as `@shared-state/shared-state`.
- `widget-frame` - the shared widget shell component library in `libs/widget-frame`, packaged as `@widget-frame/widget-frame`.
- `widget-kit-grid` - the composable AG Grid toolkit library in `libs/widget-kit/grid`, packaged as `@widget-kit/grid`.
- `widget-kit-chart` - the shared Highcharts chart toolkit library in `libs/widget-kit/chart`, packaged as `@widget-kit/chart`.
- `widget-kit-chat` - the shared chat component library in `libs/widget-kit/chat`, packaged as `@widget-kit/chat`.
- `widget-kit-instrument` - the shared instrument-selection panel library in `libs/widget-kit/instrument`, packaged as `@widget-kit/instrument`.
- `testing-utils` - the generic mock widget seed state helper library in `libs/testing-utils`, packaged as `@testing-utils/testing-utils`.
- `widgets-send-message` - the send message showcase widget Module Federation remote in `apps/widgets/core/send-message`.
- `widgets-receive-message` - the receive message showcase widget Module Federation remote in `apps/widgets/core/receive-message`.
- `widgets-message-logger` - the message logger showcase widget Module Federation remote in `apps/widgets/core/message-logger`.
- `widgets-showcase-console` - the showcase console showcase widget Module Federation remote in `apps/widgets/core/showcase-console`.
- `widgets-core-grid` - the core grid showcase widget Module Federation remote in `apps/widgets/core/core-grid`.
- `widgets-core-chart` - the Core Chart showcase widget Module Federation remote in `apps/widgets/core/core-chart`.
- `widgets-core-filter` - the core filter showcase filter form Module Federation remote in `apps/widgets/core/core-filter`.
- `widgets-core-chat` - the Core Chat showcase assistant widget Module Federation remote in `apps/widgets/core/core-chat`.
- `widgets-security-search` - the Security Search research widget Module Federation remote in `apps/widgets/investment-research/security-search`, owned by `issuer-research`.
- `widgets-credit-ratings` - the Credit Ratings research widget Module Federation remote in `apps/widgets/investment-research/credit-ratings`, owned by `issuer-research`.
- `widgets-portfolio-exposure` - the Portfolio Exposure widget Module Federation remote in `apps/widgets/portfolio-management/portfolio-exposure`, owned by `portfolio-exposure`.
- `projects` - the project registry, ownership tag and CODEOWNERS validation tooling in `tools/projects`.
- `ports` - the workspace port registry tooling in `tools/ports`.
- `widget-plugin` - the local Nx plugin in `tools/widget-plugin` with the `@workspace/widget-plugin:widget-library` generator.
- `local-backend` - the local mock OAuth and user state backend in `tools/local-backend` that serves `/api` on port `4400`.
- `local-widget-host` - the local development gateway in `tools/local-widget-host` that discovers every widget remote and serves them through one port.
- `showcase` - the Angular Module Federation host application in `apps/showcase` built from the design system packages and widget remotes.

See [workspace-projects.md](./workspace-projects.md) for per-project details, key paths, and build outputs.

## Workspace configuration

- `nx.json` configures build caching, eslint target inference, Storybook plugin targets, `@nx/rspack/plugin` inferred Rspack build and serve targets, release versioning, a fixed release group for the design system packages, and `scss` style defaults for generated Angular projects.
- `tools/ports` holds the shared workspace port registry, widget port allocation helpers, the Nx graph launcher, and the `ports:check` and `ports:sync-devcontainer` targets; `local-widget-host:sync-manifest` regenerates the local development manifest from the validated widget inventory; see [port-registry.md](../tools/ports/docs/port-registry.md).
- `tools/projects` validates the project registry, shared package records, ownership tags, widget metadata capabilities, composition fixtures and generated CODEOWNERS through `projects:check` and `projects:sync-codeowners`, and its inventory accepts flat and nested widget roots while rejecting duplicate project, widget type, container or port entries; see [domain-ownership.md](./domain-ownership.md).
- `configuration/projects/` holds one reviewed ownership record per project including `sharedPackages` maintainer records, and `configuration/apps/<workflow-id>/` holds reviewed pilot app and shared composition seeds.
- `eslint.config.mjs` configures `@nx/enforce-module-boundaries` with the tag constraints listed in [dependency boundaries](./design-system-development.md#dependency-boundaries); `project:` and `domain:` tags classify ownership and do not constrain imports.
- Widget remotes live under `apps/widgets/<domain>/<widget>` and carry one `project:<id>` and one `domain:<id>` tag alongside `scope:widgets` and `type:widget-remote`; all eight original remotes belong to `showcase-examples` under `core`, and the pilot remotes belong to `issuer-research` and `portfolio-exposure`.
- `.github/workflows/ci.yml` runs `projects:check`, `ports:check`, `interop:check-docs`, `npm run test:tools`, token generation checks, lint, style lint and build.
- `.github/instructions/` holds the project's Angular, Nx, styling, charts, date, and interop handling guidelines.
- `.agents/skills/` holds the repository agent skills: `adr-creator`, `ag-dev`, `agent-efficiency-audit`, `chart-manager`, `doc-manager`, `ds-manager`, `instructions-writer`, `interop-manager`, `mock-services-manager`, `readme-manager`, `setup-e2e-tests`, `skill-writer`, `state-management`, `styling-manager`, `widget-kit-manager`, and `widget-manager`.
- `.github/skills` is a symlink to `.agents/skills`; search `.agents/skills` to avoid duplicate matches.

## Common commands

Build the framework-agnostic design system packages:

```sh
npx nx build design-system-tokens
npx nx build design-system-styles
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
npx nx build design-system-pipes
npx nx build design-system-tree
```

Build the date service library:

```sh
npx nx build date-service
npx nx run date-service:node-build
```

Build the mock service libraries:

```sh
npx nx build order-service
npx nx build chat-service
npx nx build instrument-service
npx nx build research-service
npx nx build portfolio-service
npx nx build user-directory-service
```

Build the interop library:

```sh
npx nx build interop
npx nx run interop:check-docs
```

Build the shared showcase state library:

```sh
npx nx build shared-state
```

Build the shared widget frame library:

```sh
npx nx build widget-frame
```

Build the shared grid toolkit library:

```sh
npx nx build widget-kit-grid
```

Build the shared chart toolkit library:

```sh
npx nx build widget-kit-chart
```

Build the shared chat library:

```sh
npx nx build widget-kit-chat
```

Build the shared instrument-selection panel library:

```sh
npx nx build widget-kit-instrument
```

Build the testing utilities library:

```sh
npx nx build testing-utils
```

Build a widget remote:

```sh
npx nx build widgets-send-message
```

Run widget-local Playwright tests:

```sh
npx nx run widgets-core-filter:e2e
npx nx run widgets-core-grid:e2e
npx nx run widgets-core-chart:e2e
npx nx run widgets-showcase-console:e2e
```

Run the root Playwright suite, including the visual baseline:

```sh
npm run test:visual
```

Run the built Showcase and Storybook deployment smoke suites after building for the selected environment:

```sh
npm run test:deploy-showcase
npm run test:deploy-storybook
```

See [deployment.md](./deployment.md) for the manual Showcase and Storybook deployment workflows, `github-pages` and `production` environments, tag scheme, and local and live service prerequisites.

Refresh visual snapshots after reviewed intentional changes:

```sh
npm run test:visual:update
```

Build the showcase application:

```sh
npx nx build showcase
```

Serve the showcase host alone (start the local backend for sign-in; widget slots wait for remotes and show load errors until they are served):

```sh
npx nx serve showcase
```

Start the local backend on port `4400`:

```sh
npx nx run local-backend:serve
```

Start the local widget gateway on port `4300`:

```sh
npx nx run local-widget-host:serve
```

Start showcase on port `4200` with the local manifest proxy:

```sh
npx nx run showcase:local
```

Start selected widget dev servers by widget or project, or omit the selector to start every discovered widget:

```sh
npx nx run local-widget-host:serve-widgets --widgets=send-message,receive-message
npx nx run local-widget-host:serve-widgets --projects=issuer-research
npx nx run local-widget-host:sync-manifest
```

Serve the showcase with one or more widget remotes directly:

```sh
npx nx run-many -t serve -p showcase widgets-send-message
```

Serve the built showcase and one or more built widget remotes:

```sh
npx nx run-many -t serve-static -p showcase widgets-send-message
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
npx nx run-many -t lint
```

Lint styles:

```sh
npm run lint:styles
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

Explore the project graph on port `4600`:

```sh
npm run graph
```

Validate workspace port assignments, the local development manifest and devcontainer forwarding:

```sh
npx nx run ports:check
```

Validate the project registry, shared package records, ownership tags, widget capability metadata, composition fixtures and CODEOWNERS:

```sh
npx nx run projects:check
npx nx run projects:sync-codeowners
```

Run the workspace tooling tests for discovery, duplicate validation, registry records, stable IDs and the generator dry run:

```sh
npm run test:tools
```

Check interop message catalog documentation:

```sh
npx nx run interop:check-docs
```

Generate a new Angular library:

```sh
npx nx g @nx/angular:lib my-lib
```

Generate a new widget remote under the owning project's domain path:

```sh
npx nx g @workspace/widget-plugin:widget-library notes --project issuer-research
```
