# Workspace Commands

This reference collects the common local build, serve, test, lint, validation and generation commands for the Nx workspace.
For workspace layout and configuration, see [workspace.md](./workspace.md).
For per-project paths and build outputs, see [workspace-projects.md](./workspace-projects.md).
For the serveable widget inventory and widget serving shortcuts, see [serving-widgets.md](../apps/widgets/docs/serving-widgets.md).

## Build

Build or verify the framework-agnostic design system packages:

```sh
npx nx run design-system-tokens:check-generated
npx nx run-many -t build -p design-system-tokens,design-system-styles,design-system-icons
```

Build the design system component libraries:

```sh
npx nx run-many -t build -p design-system,design-system-navigation,design-system-forms,design-system-overlays,design-system-layout,design-system-data,design-system-disclosure,design-system-pickers,design-system-pipes,design-system-tree
```

Build the date service and mock service libraries:

```sh
npx nx run-many -t build -p date-service,order-service,chat-service,instrument-service,research-service,portfolio-service,user-directory-service
npx nx run date-service:node-build
```

Build the shared libraries and toolkits:

```sh
npx nx run-many -t build -p interop,shared-state,widget-frame,widget-kit-grid,widget-kit-chart,widget-kit-chat,widget-kit-instrument,testing-utils
```

Build showcase and widget remotes:

```sh
npx nx build showcase
npx nx build widgets-send-message
npx nx run-many -t build --skip-nx-cache
```

Build the workspace Storybook static catalog:

```sh
npx nx run design-system:build-storybook
```

## Test

Run root Playwright tests, including the visual baseline:

```sh
npm run test:visual
```

Plan or run the E2E suites affected by the current branch:

```sh
npm run test:e2e:plan
npm run test:e2e:affected
```

Run selected root specs:

```sh
npm run test:visual -- tests/compositions/research-workspace.spec.ts tests/compositions/composition-authoring.spec.ts tests/interop/interop.spec.ts tests/shell/workbench-layout.spec.ts tests/widgets/widget-state.spec.ts
```

Update changed visual snapshots:

```sh
npm run test:visual:update
```

Update one visual spec:

```sh
node tests/utils/reset-state.mjs && npx playwright test tests/visual/showcase.visual.spec.ts --update-snapshots=changed
```

Run widget-local Playwright tests:

```sh
npx nx run widgets-core-filter:e2e
npx nx run widgets-core-grid:e2e
npx nx run widgets-core-chart:e2e
npx nx run widgets-showcase-console:e2e
```

Run deployment smoke suites after building for the selected environment:

```sh
npm run test:deploy-showcase
npm run test:deploy-storybook
```

Run workspace tooling tests:

```sh
npm run test:tools
npx nx run projects:test
npx nx run local-backend:test
npx nx run releases:test
npx nx run local-widget-host:test
npx nx run docs:test
```

Run the local widget release smoke test after publishing fixture assets:

```sh
npm run test:release
```

## Serve

Start the local backend on port `4400`:

```sh
npm run serve:backend
```

Start the local widget gateway on port `4300`:

```sh
npm run serve:gateway
```

Start showcase on port `4200` with the local manifest proxy:

```sh
npm run serve:showcase
```

Start selected widget dev servers by widget, project or domain, or omit the selector to start every discovered widget:

```sh
npm run serve:widgets
npm run serve:widgets -- --widgets=send-message,receive-message
npm run serve:widgets -- --projects=issuer-research
npm run serve:widgets -- --domains=investment-research
npm run serve:widgets:core
npm run serve:widgets:issuer-research
```

Regenerate the local development manifest:

```sh
npx nx run local-widget-host:sync-manifest
```

Stop local backend, gateway, showcase and widget dev servers:

```sh
npm run stop:local
```

Serve showcase alone while the local backend handles sign-in:

```sh
npx nx serve showcase
```

Serve showcase with one or more widget remotes directly:

```sh
npx nx run-many -t serve -p showcase widgets-send-message
```

Serve built showcase and widget remotes:

```sh
npx nx run-many -t serve-static -p showcase widgets-send-message
```

Start the workspace Storybook catalog for the design system, widget-kit, widget-frame and widget remotes:

```sh
npx nx run design-system:storybook
```

Start the local package registry:

```sh
npx nx run local-registry
```

Explore the Nx project graph on port `4600`:

```sh
npm run graph
```

## Lint and validate

Lint projects and styles:

```sh
npx nx run-many -t lint
npm run lint:styles
```

Validate tokens, ownership, launch gates, pilot measurements, releases, ports, interop docs and repository docs:

```sh
npx nx run design-system-tokens:check-generated
npx nx run projects:check
npx nx run releases:check
npx nx run ports:check
npx nx run interop:check-docs
npm run docs:check
```

`projects:check` also validates `configuration/launch-gates.json` and recomputes the cross-domain counts in `configuration/measurements/pilot.json`.

Regenerate CODEOWNERS after ownership changes:

```sh
npx nx run projects:sync-codeowners
```

Publish or verify immutable widget release assets:

```sh
node tools/releases/publish-release.mjs --descriptor configuration/releases/issuer-research/issuer-research-1.2.0.json
node tools/releases/check-releases.mjs --verify-assets
```

Resolve a widget deployment plan and run a local mock deployment after building the selected widgets:

```sh
node tools/deploy/resolve-widget-deployment.mjs --environment mock --domain investment-research --json
node tools/deploy/resolve-widget-deployment.mjs --environment mock --app research-workspace --plan deployment-plan.json
node tools/deploy/resolve-widget-deployment.mjs --environment mock --project order-execution --json
NX_TUI=false NX_DAEMON=false npx nx run-many -t build -p widgets-credit-ratings,widgets-security-search
node tools/deploy/deploy-widgets.mjs --plan deployment-plan.json --project issuer-research --environment mock
```

Optionally synchronize forwarded ports for a local devcontainer:

```sh
npx nx run ports:sync-devcontainer
```

Generate tokens after editing token sources:

```sh
npx nx run design-system-tokens:generate
```

Show project details:

```sh
npx nx show project design-system
```

## Generate

Generate an Angular library:

```sh
npx nx g @nx/angular:lib my-lib
```

Generate a widget remote under the owning project's domain and capability group:

```sh
NX_TUI=false NX_DAEMON=false npx nx g @workspace/widget-plugin:widget-library notes --project issuer-research --group issuer-research
```

Run the follow-up checks from [widget-onboarding.md](../configuration/docs/widget-onboarding.md).
