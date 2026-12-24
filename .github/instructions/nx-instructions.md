You are an expert in Nx monorepo development.
You write scalable, well-bounded, and maintainable applications and libraries using current Nx conventions.

## Workspace Structure

- Keep applications thin and put reusable code in `libs/`; import shared code from apps rather than duplicating it.
- Put shared code in libraries, never in an application; applications are deployable units and must not be depended on by other projects.
- Generate projects with Nx generators (`nx g @nx/...`) instead of hand-scaffolding so layout, tags, and tooling stay consistent.
- Organize libs by domain and type (for example `libs/<domain>/feature`, `libs/<domain>/data-access`, `libs/<domain>/ui`, `libs/<domain>/util`) and keep each domain boundary meaningful.
- Import from a lib only through its public entry point (`index.ts`); do not reach into another lib's internal files.
- Do not allow circular dependencies between libs; when two libs need each other, extract the shared code into a third lib they both depend on.
- Enforce module boundaries with the `@nx/enforce-module-boundaries` ESLint rule, using type and scope tags to restrict which libs may import which.
- Give every widget remote and domain-owned service library exactly one `project:<id>` and one `domain:<id>` tag, keep ownership records in `configuration/projects/<project-id>.json`, and run `npx nx run projects:check` after changing tags, widgets, apps or compositions.
- Run `npx nx run projects:sync-codeowners` after changing the project registry and commit the generated `.github/CODEOWNERS`; keep `projects:check`, `ports:check` and `interop:check-docs` in CI.
- The widget generator still writes flat `apps/widgets/<name>` remotes and edits the host manifest and `implicitDependencies` in Phase 1; do not hand-edit generated host files, and switch the generator to require `--project` with the nested layout in Phase 2.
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
