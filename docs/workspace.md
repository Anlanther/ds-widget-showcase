# Workspace

The repository is an Nx workspace for Angular 22.3 libraries and applications, managed with npm and Nx 24.
It contains the design system packages, shared widget libraries, mock domain services, the showcase host, twelve widget remotes under `apps/widgets/<domain>/<widget>`, and the workspace tooling under `tools/`.
See [repository-structure.md](./repository-structure.md) for directory responsibilities and team boundaries and [platform-architecture.md](./platform-architecture.md) for how the host, widgets, compositions and releases work together.

## Projects

Nx detects forty-nine projects across the design system, services, shared libraries, widget remotes, host application and tooling:

- Design system packages in `libs/design-system/*` for tokens, styles, icons, UI and component domains.
- Services in `libs/date-service`, `libs/order-service`, `libs/chat-service`, `libs/instrument-service`, `libs/research-service`, `libs/portfolio-service`, `libs/user-directory-service`.
- Shared libraries in `libs/interop`, `libs/shared-state`, `libs/widget-frame`, `libs/widget-kit/*` and `libs/testing-utils`.
- Widget remotes in `apps/widgets/core/`, `apps/widgets/investment-research/`, `apps/widgets/portfolio-management/` and `apps/widgets/trading-execution/`.
- The showcase host in `apps/showcase`.
- Tooling projects in `tools/projects`, `tools/ports`, `tools/widget-plugin`, `tools/local-backend`, `tools/local-widget-host`, `tools/releases` and `tools/docs-check`.

See [workspace-projects.md](./workspace-projects.md) for per-project entries, key paths, mobile notes and build outputs.

## Workspace configuration

- `nx.json` configures build caching, eslint target inference, Storybook plugin targets, `@nx/rspack/plugin` inferred Rspack build and serve targets, release versioning, a fixed release group for the design system packages, and `scss` style defaults for generated Angular projects.
- `tools/ports` holds the shared workspace port registry, widget port allocation helpers, the Nx graph launcher, the `ports:check` target, and optional local devcontainer synchronization; see [port-registry.md](../tools/ports/docs/port-registry.md).
- `tools/projects` validates the project registry, shared package records, ownership tags, widget metadata capabilities, composition fixtures, versioned composition export documents and generated CODEOWNERS; see [domain-ownership.md](./domain-ownership.md).
- `tools/releases` validates the host runtime profile, immutable release descriptors, environment pointers, host compatibility, catalogue snapshots and immutable asset publication; see [widget-release-model.md](./widget-release-model.md).
- `tools/local-backend` serves the shared catalog, workflow maintainer composition authoring with versioned import and export, catalogue search, composition publications, release records and per-user state, with unit tests through `npx nx run local-backend:test`; see [local-backend.md](../tools/local-backend/docs/local-backend.md).
- `tools/docs-check` validates docs index hierarchies, local links, ADR rows, package README pointers, project docs coverage and Markdown dash style through `docs:check`; see [check-docs.md](../tools/docs-check/docs/check-docs.md).
- `configuration/projects/` holds one reviewed ownership record per project including `sharedPackages` maintainer records.
- `configuration/apps/<workflow-id>/` holds reviewed app seeds and shared composition fixtures, including the trading execution example and the Batch 2 and 3 workflow owners and the Batch 4 and 5 workflow owners `operational-risk`, `regulatory-filings`, `finance-ledger`, `treasury-ops`, `people-rewards`, `data-catalog`, `analytics-workbench` and `case-management`; see [launch-gates.md](./launch-gates.md).
- `configuration/host/`, `configuration/releases/<project-id>/` and `configuration/environments/<environment>/` hold the host runtime profile, immutable release descriptors and seeded non-production pointers.
- `configuration/launch-gates.json` and `configuration/measurements/pilot.json` hold the reviewed production onboarding gates and pilot measurement baseline validated by `npx nx run projects:check`; see [launch-gates.md](./launch-gates.md).
- `eslint.config.mjs` configures `@nx/enforce-module-boundaries` with the tag constraints listed in [dependency boundaries](./design-system-development.md#dependency-boundaries); `project:` and `domain:` tags classify ownership and do not constrain imports.
- Widget remotes live under `apps/widgets/<domain>/<widget>` and carry one `project:<id>` and one `domain:<id>` tag alongside `scope:widgets` and `type:widget-remote`.
- `.github/workflows/ci.yml` runs `projects:check`, `releases:check`, `ports:check`, `interop:check-docs`, `docs:check`, `npm run test:tools`, token generation checks, lint, style lint and build.
- Documentation indexes form a hierarchy: root `docs/index.md` links top-level group indexes, group `docs/index.md` hubs link child groups and packages, and package indexes link their own docs. Group folders have no README.
- `.github/instructions/` holds the project's Angular, Nx, styling, charts, date, interop, test ID and mobile guidelines.
- `.agents/skills/` holds the repository agent skills; `.github/skills` is a symlink to `.agents/skills`, so search `.agents/skills` to avoid duplicate matches.

## Quick start

Start the local backend, gateway, showcase and selected widget dev servers in separate terminals:

```sh
npx nx run local-backend:serve
npx nx run local-widget-host:serve
npx nx run showcase:local
npx nx run local-widget-host:serve-widgets --widgets=send-message,receive-message
```

Run the common validation set:

```sh
npm run docs:check
npm run test:tools
npx nx run projects:check
npx nx run releases:check
npx nx run local-backend:test
npx nx run ports:check
npx nx run interop:check-docs
npm run test:visual
npm run test:release
```

Use `npm run stop:local` before `npm run test:visual` when backend code, seeds, compositions or widget inventory changed.
Use `npm run test:visual:update` for reviewed visual snapshot changes.
See [workspace-commands.md](./workspace-commands.md) for the full build, test, serve, lint and generation command catalog.
