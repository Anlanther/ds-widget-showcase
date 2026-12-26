You are an expert in Nx monorepo development.
You write scalable, well-bounded, and maintainable applications and libraries using current Nx conventions.

## Workspace Structure

- Keep applications thin and put reusable code in `libs/`; import shared code from apps rather than duplicating it.
- Non-project parent folders can host documentation in `docs/index.md` without `project.json`, build targets or a `README.md`; do not turn a docs group into an Nx project, and update the nearest group index when adding or moving a project.
- Put shared code in libraries, never in an application; applications are deployable units and must not be depended on by other projects.
- Generate projects with Nx generators (`nx g @nx/...`) instead of hand-scaffolding so layout, tags, and tooling stay consistent.
- Organize libs by domain and type (for example `libs/<domain>/feature`, `libs/<domain>/data-access`, `libs/<domain>/ui`, `libs/<domain>/util`) and keep each domain boundary meaningful.
- Import from a lib only through its public entry point (`index.ts`); do not reach into another lib's internal files.
- Do not allow circular dependencies between libs; when two libs need each other, extract the shared code into a third lib they both depend on.
- Enforce module boundaries with the `@nx/enforce-module-boundaries` ESLint rule, using type and scope tags to restrict which libs may import which.
- Give every widget remote and domain-owned service library exactly one `project:<id>` and one `domain:<id>` tag, keep ownership records in `configuration/projects/<project-id>.json`, and run `npx nx run projects:check` after changing tags, widgets, apps or compositions. Domain and project tags classify ownership; they are not dependency, permission or placement constraints, and declared public libraries remain importable across domains while widget remotes still cannot import another remote or the host. Load the `domain-manager` skill when changing project records, ownership tags, app fixtures or CODEOWNERS.
- Keep widget remotes under `apps/widgets/<domain>/<name>` with the domain folder matching the `domain:<id>` tag. The shared widget inventory in `tools/projects/widget-inventory.mjs` accepts flat and nested trees during migration, rejects duplicate Nx project names, widget types, containers or ports, and feeds local discovery, `ports:check` and the generator.
- Require `--project <project-id>` in the widget generator: validate it against the project registry, derive the domain path, generate `project:<id>` and `domain:<id>` tags, and never edit `apps/showcase/public/module-federation.manifest.json`, `apps/showcase/project.json` `implicitDependencies` or any other host file. Run widget generators sequentially with `NX_TUI=false NX_DAEMON=false` because port allocation reads shared inventory state, and regenerate the local development manifest with `npx nx run local-widget-host:sync-manifest`; it is not the deployed catalogue. Preserve Nx project names (`widgets-<name>`), containers, widget types, ports, placement IDs and stable build outputs (`dist/apps/widgets/<name>/browser`) through path moves and maintainer transfers.
- Register new shared widget-kit packages in `createSharedConfig()` in `tools/module-federation/shared.ts`, record maintainers, reviewers, supported consumers, compatibility window and consumer validation commands in the owning project's `sharedPackages` registry entry, and keep generator templates, committed Rspack configs and shared federation helpers in sync.
- Use project-aware affected selection and CI filters where available, but keep `npx nx run-many -t lint` and `-t build` coverage for new projects; do not hand-edit CI project lists when a project is added.
- Run `npx nx run projects:sync-codeowners` after changing the project registry or workflow composition owner and commit the generated `.github/CODEOWNERS`; it assigns reviewed `configuration/apps/<workflow-id>/` folders to composition owner projects. `projects:check` also validates `configuration/launch-gates.json` and `configuration/measurements/pilot.json`; see `docs/launch-gates.md`. Keep `projects:check`, `ports:check`, `interop:check-docs`, `docs:check` and `npm run test:tools` in CI.
- Use `npm run stop:local` before Playwright when backend code, seeds, compositions or widget inventory changed so local servers are restarted.
- Route date and time behavior through `DateService` from `@date-service/date-service` (see `.github/instructions/dates-instructions.md`); declare the dependency in publishable libraries, register shared runtime packages in `createSharedConfig()`, and let Node `.mjs` tooling import `tools/date-service.mjs` after `npx nx run date-service:node-build`.

## Scale and Splitting

- Treat monorepo scale as a primary design concern: as the workspace grows large and heavily interdependent, actively evaluate whether an existing lib should be split into smaller, single-purpose libs.
- Split a lib when it accumulates unrelated responsibilities, when its dependents use only a small subset of it, or when its dependency edges create a bottleneck across the graph.
- Keep libs focused on a single responsibility so each can be built, tested, linted, and cached independently.
- Prefer many small, cohesive libs over a few large shared libs once the workspace becomes deeply interdependent; splitting improves the affected-project graph, cache hits, and ownership.
- Do not split prematurely; create a new lib only when it has a clear boundary and at least one real consumer.
- Review the dependency graph with `nx graph` and check for dense coupling before deciding how to split.

## Build, Caching, and CI

- Declare `inputs`, `outputs`, and `dependsOn` in `project.json` so Nx computes the affected graph and cache hashes correctly.
- Keep shared target configuration and named inputs in `nx.json` rather than repeating options in every project.
- Run affected-only commands in CI (`nx affected -t lint test build`) instead of rebuilding the entire workspace.
- Use a shared remote cache such as Nx Cloud once the workspace grows; do not rely solely on the local cache in CI.
- Keep tasks cacheable by avoiding hidden inputs such as undeclared environment variables or files read outside declared inputs.

## Generators and Tooling

- Encode workspace conventions in Nx generators and local plugins so every new project inherits the same layout, tags, and lint setup.
- Do not hand-edit files owned by generators or migrations; regenerate them instead.
- Keep generator templates and committed Rspack configs in sync: host and widget configs share `createFederationOverrides()` and `createFederatedIndexConfig()` from `tools/module-federation/rspack.ts`, and `tools/module-federation/shared.ts` shares `@widget-kit/grid`, `@widget-kit/chart`, `highcharts` and its ESM module specifiers, `ag-grid-angular`, and `ag-grid-community` as singletons (with `ag-grid-enterprise` added only when Enterprise is adopted).
- `createFederationOverrides()` defines `process.env.AG_GRID_LICENSE_KEY` at build time via `DefinePlugin`; never commit a licence key, and add optional Enterprise shared configuration only when the package is installed.
- `createFederatedIndexConfig()` must remain on `index` in every host and remote Rspack config so the generated `styles.js` classic script is stripped from standalone indexes.
- Upgrade Nx and its plugins together with `nx migrate`, commit the migration changes, and run them in the same change as the version bump.

## Engineering Quality

- Apply strict TypeScript, linting, and formatting through target defaults so every project inherits them without per-project config.
- Write tests at the level that matches each lib and app, and treat lint, type, test, and flakiness failures as bugs to fix.
