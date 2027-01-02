# Workspace

The repository is an Nx workspace for Angular 22.3 libraries and applications, managed with npm and Nx 24.
It contains the design system packages, shared widget libraries, mock domain services, the showcase host, capability-grouped widget remotes under `apps/widgets/<domain>/<widget-group>/<widget>`, and the workspace tooling under `tools/`.
See [repository-structure.md](./repository-structure.md) for directory responsibilities and team boundaries and [platform-architecture.md](./platform-architecture.md) for how the host, widgets, apps and releases work together.

## Projects

Nx discovers projects across the design system, services, shared libraries, widget remotes, host application and tooling:

- Design system packages in `libs/design-system/*` for tokens, styles, icons, UI and component domains.
- Services in `libs/date-service`, `libs/core-demo-service`, `libs/chat-service`, `libs/instrument-service`, `libs/user-directory-service`.
- Shared libraries in `libs/interop`, `libs/shared-state`, `libs/widget-frame`, `libs/widget-kit/*` and `libs/testing-utils`.
- Widget remotes in `apps/widgets/core/`.
- The showcase host in `apps/showcase`.
- Tooling projects in `tools/projects`, `tools/ports`, `tools/widget-plugin`, `tools/local-backend`, `tools/local-widget-host`, `tools/releases`, `tools/docs-check` and `tools/storybook-docs`.

See [workspace-projects.md](./workspace-projects.md) for per-project entries, key paths, mobile notes and build outputs.

## Workspace configuration

- `nx.json` configures build caching, eslint target inference, Storybook plugin targets, `@nx/rspack/plugin` inferred Rspack build and serve targets, release versioning, a fixed release group for the design system packages, and `scss` style defaults for generated Angular projects.
- `tools/ports` holds the shared workspace port registry, widget port allocation helpers, the Nx graph launcher, the `ports:check` target, and optional local devcontainer synchronization; see [port-registry.md](../tools/ports/docs/index.md).
- `tools/projects` validates the project registry, domain widget groups, lifecycle records, shared package records, ownership tags, widget metadata capabilities, app seeds and generated CODEOWNERS; see [domain-ownership.md](../configuration/docs/domain-ownership.md) and [widget-lifecycle.md](../configuration/docs/widget-lifecycle.md).
- `tools/releases` validates the host runtime profile, immutable release descriptors, environment pointers, host compatibility, catalogue snapshots and immutable asset publication; see [widget-release-model.md](../configuration/docs/widget-release-model.md).
- `tools/local-backend` serves the shared catalog, release records, catalogue snapshots, widget lifecycle reporting, host usage aggregation and per-user state, with unit tests through `npx nx run local-backend:test`; see [local-backend.md](../tools/local-backend/docs/local-backend.md).
- `tools/docs-check` validates docs index hierarchies, local links, ADR rows, package README pointers, project docs coverage and Markdown dash style through `docs:check`; see [check-docs.md](../tools/docs-check/docs/check-docs.md).
- `tools/storybook-docs` validates design system story docs headings, widget-kit component story coverage, titles, description headings and runtime import isolation, required widget story exports, widget docs inventories and widget docs headings, and catalog overview page coverage through `storybook:docs:check`; see [check-storybook-docs.md](../tools/storybook-docs/docs/check-storybook-docs.md).
- `configuration/projects/` holds one reviewed ownership record per project including `sharedPackages` maintainer records.
- `configuration/domains/` holds controlled capability groups for widget remotes, and `configuration/widgets/` holds reviewed widget lifecycle and disposition records.
- `configuration/apps/<slug>/` holds reviewed app seeds; see [launch-gates.md](../configuration/docs/launch-gates.md).
- `configuration/host/`, `configuration/releases/<project-id>/` and `configuration/environments/<environment>/` hold the host runtime profile, immutable release descriptors and seeded non-production pointers.
- `configuration/launch-gates.json` and `configuration/measurements/pilot.json` hold the reviewed production onboarding gates and pilot measurement baseline validated by `npx nx run projects:check`; see [launch-gates.md](../configuration/docs/launch-gates.md).
- `eslint.config.mjs` configures `@nx/enforce-module-boundaries` with the tag constraints listed in [dependency boundaries](./design-system-development.md#dependency-boundaries); `project:` and `domain:` tags classify ownership and do not constrain imports.
- Widget remotes live under `apps/widgets/<domain>/<widget-group>/<widget>` and carry one `project:<id>` and one `domain:<id>` tag alongside `scope:widgets` and `type:widget-remote`.
- `.github/workflows/ci.yml` runs `projects:check`, `releases:check`, `ports:check`, `interop:check-docs`, `docs:check`, `storybook:docs:check`, `npm run test:tools`, token generation checks, lint, style lint and build; see [workflows.md](./workflows.md) for every workflow and its triggers.
- Documentation indexes form a hierarchy: root `docs/index.md` links top-level group indexes, group `docs/index.md` hubs link child groups and packages, and package indexes link their own docs. Group folders have no README.
- `.github/instructions/` holds the project's Angular, Nx, styling, charts, date, interop, test ID, mobile and Storybook guidelines.
- `.agents/skills/` holds the repository agent skills; `.github/skills` is a symlink to `.agents/skills`, so search `.agents/skills` to avoid duplicate matches.

## Commands

See [workspace-commands.md](./workspace-commands.md) for build, serve, test, lint, validation and generation commands.
Run `npm run stop:local` before Playwright suites when backend code, seeds, release fixtures or widget inventory change.
