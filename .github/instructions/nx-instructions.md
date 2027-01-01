# Nx Instructions

Applies to Nx workspace configuration, project configuration, generators, shared package registry records and CI changes.

## Workspace structure and boundaries

- Keep applications thin and put reusable code in `libs/`; import shared code through public entry points and never depend on an application from another project.
- Keep non-project docs groups free of `project.json`, build targets and `README.md`; update the nearest group `docs/index.md` when adding or moving a project.
- Enforce module boundaries with `@nx/enforce-module-boundaries` using the tags listed in [design-system-development.md](../../docs/design-system-development.md#dependency-boundaries).
- Give every widget remote and domain-owned service library exactly one `project:<id>` and one `domain:<id>` tag backed by `configuration/projects/<project-id>.json`, `configuration/domains/<domain>.json` and `configuration/widgets/<widget-type>.json`; their ownership tags never restrict imports. Load `app-creator` for app composition, workspace topology and widget placement, `domain-manager` for project records, ownership tags, app fixture validation or CODEOWNERS, and `access-manager` for access policies, personas, roles or capabilities, and run `npx nx run projects:check`.
- Non-core teams raise core requests through `showcase-rubric` instead of editing core-owned paths; approved host changes are implemented through `showcase-host-manager`.
- Keep widget remotes under `apps/widgets/<domain>/<widget-group>/<name>` with the domain folder matching `domain:<id>` and the group registered in `configuration/domains/<domain>.json`; the shared inventory rejects unregistered groups and duplicate Nx project names, widget types, containers or ports.
- Keep widget lifecycle decisions in `configuration/widgets/<widget-type>.json` and operational usage in host-side aggregate data, not compiled `WidgetMetadata`; the Lifecycle console is read-only and lifecycle changes follow the manual checklist in `configuration/docs/widget-lifecycle.md`; see ADR 0008.
- Require `--project <project-id>` and `--group <widget-group>` in the widget generator, run generators sequentially with `NX_TUI=false NX_DAEMON=false`, and keep generated Nx project names, containers, widget types, ports, placement IDs and build outputs stable through moves and transfers. Never hand-edit `apps/showcase/public/module-federation.manifest.json` or `apps/showcase/project.json` `implicitDependencies`; run `npx nx run local-widget-host:sync-manifest` and `npx nx run ports:check` after moving or renaming a widget, and treat the local manifest as development discovery, not the deployed catalogue.
- Register shared widget-kit packages in `createSharedConfig()`, record shared package metadata in the owning project's `sharedPackages` (maintainers, reviewers, supported consumers, compatibility window and consumer validation commands), and keep generator templates, committed Rspack configs and shared federation helpers in sync.
- Run `npx nx run projects:sync-codeowners` after changing the project registry or project owner, and commit the generated `.github/CODEOWNERS`.
- Keep `projects:check`, `releases:check`, `ports:check`, `interop:check-docs`, `docs:check` and `npm run test:tools` in CI; do not hand-edit CI project lists when a project is added.
- Read `docs/workflows.md` before changing `.github/workflows/`, and use the `release-manager` skill to dispatch workflows or answer release and deployment questions.
- Keep new and existing workflows independent of developer-local devcontainer configuration: never read or depend on `.devcontainer/`, declare runners, images and environments explicitly in the workflow, and keep devcontainer synchronization an optional local command; see ADR 0005.
- Run `npm run stop:local` before Playwright when backend code, seeds, release fixtures or widget inventory changed.

## Generators and build configuration

- Do not hand-edit files owned by generators or migrations; regenerate them instead.
- Keep `createFederationOverrides()` and `createFederatedIndexConfig()` from `tools/module-federation/rspack.ts` in host and remote Rspack configs; `createFederationOverrides()` defines `process.env.AG_GRID_LICENSE_KEY` at build time and never commits a key.
- Keep `createFederatedIndexConfig()` on `index` so standalone previews strip the duplicate `styles.js` classic script.
- Declare `inputs`, `outputs` and `dependsOn` in `project.json` and keep shared target configuration and named inputs in `nx.json` so affected graph and cache hashes stay correct.
- Keep tasks cacheable by avoiding undeclared hidden inputs such as environment variables or files read outside declared inputs.
- Upgrade Nx and its plugins together with `nx migrate` and run the migration in the same change as the version bump.
- Route Node tooling date and time behavior through `DateService` from `tools/date-service.mjs` and follow `.github/instructions/dates-instructions.md`; declare date dependencies in publishable libraries and register shared runtime packages in `createSharedConfig()`.
