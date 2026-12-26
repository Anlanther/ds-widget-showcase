# ADR 0025: Domain-Nested Widget Layout and Stable Identity

## Status

Accepted

Partially supersedes the flat `apps/widgets/<name>` generator path, host manifest edit and `implicitDependencies` decisions in [ADR 0007](./0007-widget-remote-structure-generator-and-tests.md) and the flat discovery and fixed selection lists in [ADR 0008](./0008-local-widget-development-and-ports.md); their folder structure, split local commands, port and standalone preview decisions remain in effect.

Partially superseded by [ADR 0032](./0032-capability-grouped-widget-layout.md) for capability-grouped widget paths, grouped-only inventory validation and the generator `--group` argument; stable widget identity, artifact paths, host decoupling and shared package records remain in effect.

## Date

2026-12-25

## Scope

- `widget`
- `widget-plugin`
- `local-widget-host`
- `ports`
- `projects`
- `widget-kit`
- `tooling`

## Context

Phase 1 registered domains and projects and added ownership tags, but all eleven widget remotes still lived flat under `apps/widgets/<widget>`.
The widget generator derived the Nx project suffix from the folder name and edited `apps/showcase/public/module-federation.manifest.json` plus `apps/showcase/project.json` `implicitDependencies`, so adding a widget always changed shared host files.
Local discovery scanned only one level under `apps/widgets`, ports and manifest validation read the manifest as a source of truth, and no test rejected duplicate Nx project, widget type, container or port entries across the whole inventory.
The platform architecture requires source ownership to be visible in the path, makes ownership and paths movable without changing widget identity, and promotes one real component into a maintained widget-kit package used by two consumers.
Existing links, Nx project names, containers, widget types, ports, build output paths, built-in app and workspace IDs and placement IDs must survive the move, and a maintainer transfer must not require renaming any of them.
Shared widget-kit packages also need an accountable maintainer and explicit supported consumers in the reviewed registry so responsibility survives team changes and does not default to core ownership when another domain consumes a package.

## Decision

### Domain-nested widget paths

- Place every widget remote at `apps/widgets/<domain>/<widget>` with the domain folder matching the widget's `domain:<id>` tag.
- Move the eight core-owned example remotes to `apps/widgets/core/`, the issuer research pilot remotes to `apps/widgets/investment-research/`, and the portfolio exposure pilot remote to `apps/widgets/portfolio-management/`.
- Keep the existing eight remotes under `showcase-examples` and preserve every Nx project name (`widgets-<name>`), federation container name, widget type ID, dev server port and build output path (`dist/apps/widgets/<name>/browser`) through the move.
- Keep build output paths keyed by widget name rather than source directory so existing asset namespaces, standalone static servers and stored placement identity stay stable.
- Move `send-message` first as a path-only change, confirm its Nx project name, container, widget type and port stay the same, then move the remaining remotes and compare the full inventory mapping in tests.

### One validated widget inventory

- Use one validated inventory in `tools/projects/widget-inventory.mjs` that reads `project.json`, `module-federation.config.ts`, `rspack.config.ts` and the widget metadata file without executing remote code.
- Accept flat `apps/widgets/<widget>` directories during migration and nested `apps/widgets/<domain>/<widget>` directories, reject deeper layouts, reject nested domain folders that disagree with the `domain:<id>` tag, and reject duplicate Nx project names, widget types, federation containers and dev server ports.
- Consume that same inventory from `tools/projects/check-projects.mjs`, `tools/local-widget-host/widget-discovery.mjs`, `tools/local-widget-host/serve-widgets.mjs`, `tools/local-widget-host/server.mjs`, `tools/ports/check-ports.mjs` and `tools/widget-plugin`.
- Support selecting local widget dev servers by widget directory, relative nested path, Nx project, container, widget type or owning project ID through `--widgets`, `--projects`/`--project` and the `LOCAL_WIDGETS`/`LOCAL_PROJECTS` environment variables.
- Generate `apps/showcase/public/module-federation.manifest.json` from the inventory with `npx nx run local-widget-host:sync-manifest`; `ports:check` fails when it is stale. Treat that file as a local preview convenience and not as the deployed widget catalogue.
- Remove the per-widget `implicitDependencies` list from `apps/showcase/project.json`; showcase has no static import or build dependency on individual remotes.

### Registry-backed widget generation

- Require `npx nx g @workspace/widget-plugin:widget-library <name> --project <project-id>` and validate `--project` against `configuration/projects/<project-id>.json` and the shared widget inventory before generating files.
- Derive the domain folder from the registered project record, generate `apps/widgets/<domain>/<name>`, add `project:<id>` and `domain:<id>` tags beside `scope:widgets` and `type:widget-remote`, allocate the next free widget port from the inventory and reject duplicate IDs and ports.
- Stop editing `apps/showcase/public/module-federation.manifest.json`, `apps/showcase/project.json` `implicitDependencies` or any other host file from the generator; local manifest and CODEOWNERS updates are explicit follow-up commands.
- Prove with a dry-run generator test that no host file changes and an unregistered project is rejected.

### Shared package maintainer records and promoted component

- Extend project records in `configuration/projects/<project-id>.json` with optional `sharedPackages` entries containing `package`, `path`, `maintainers`, `reviewers`, `supportedConsumers`, `compatibilityWindow` and `consumerValidation` commands.
- Require `projects:check` to cover every `libs/widget-kit/<family>` package, reject duplicate package names or paths, verify the package name matches `package.json`, reject unregistered supported consumers and generate CODEOWNERS entries for shared package paths from their maintainers.
- Promote the instrument-selection subscription and shared empty, loading and retry shell into `@widget-kit/instrument` in `libs/widget-kit/instrument` with `WkInstrumentPanel`, register it in `createSharedConfig()`, and use it from `credit-ratings` and `portfolio-exposure` without importing another remote or changing the host.
- Record `@widget-kit/instrument` in `issuer-research` with `portfolio-exposure` as a cross-domain supported consumer and register the existing `grid`, `chart` and `chat` families in `showcase-examples`.
- A maintainer transfer updates registry maintainers, reviewers and approvers and regenerates CODEOWNERS without changing package names, paths, widget IDs, catalogue URLs or asset namespaces.

### Verification and CI

- Add Node tooling tests for flat and nested discovery, duplicate Nx project, widget type, container and port entries, project selection, shared package registry records, maintainer transfer CODEOWNERS changes, stable moved-widget identity and the generator dry run, run with `npm run test:tools`.
- Run `npm run test:tools` in `.github/workflows/ci.yml` alongside `projects:check`, `ports:check` and `interop:check-docs`.
- Reuse the existing host Playwright specs for persisted placement and layout regression and the research workspace spec for both consumers of the shared instrument panel.

## Alternatives considered

- **Keep flat widget directories with ownership only in Nx tags and registry records** - rejected because source ownership stays invisible in paths and the platform architecture requires domain-nested source trees.
- **Move build outputs to `dist/apps/widgets/<domain>/<widget>`** - rejected because existing links, standalone servers and asset namespaces would change with a path move; output stays keyed by stable widget name.
- **Rename widget IDs or containers to include the domain** - rejected because existing compositions, workspaces, placements and stored state key on stable widget type, container and placement identity.
- **Keep manifest updates and `implicitDependencies` in the generator** - rejected because adding a widget would keep editing core host files and keep the manifest as a source of truth instead of a generated development artifact.
- **Require `--domain` instead of `--project`** - rejected because domains are not delivery or review records; the owning project supplies domain, review and release metadata.
- **Allow duplicate ports or rely only on `ports:check`** - rejected because discovery and the gateway must reject ambiguous remotes before serving them.
- **Use separate discovery code in local-widget-host and ports tooling** - rejected because duplicate validation rules would drift; one validated inventory feeds all consumers.
- **Remove the checked-in manifest entirely** - rejected because some static preview paths still need a file; generate it from the inventory and keep it clearly development-only.
- **Keep the instrument subscription duplicated in each widget** - rejected because the selection, empty, loading and retry shell is identical across consumers and the platform architecture requires a promoted shared component.
- **Make the new shared package core-owned because two domains use it** - rejected because accountability follows the maintaining project, and cross-domain consumers are recorded explicitly in `supportedConsumers`.
- **Manually maintain CODEOWNERS for shared packages** - rejected because registry-driven generation keeps maintainers and review paths aligned on transfer.
- **Create one widget-kit library per component** - rejected because cohesive families share build, docs and registry records.

## Consequences

### Positive

- Widget paths show domain ownership while stable Nx, container, widget type, port and artifact identities survive moves and maintainer transfers.
- Adding or moving a widget no longer requires editing host files or static port lists, and duplicate IDs or ports fail in tooling tests before serving.
- Local development can start remotes by widget or owning project, and the generated development manifest cannot drift from the inventory undetected.
- Shared widget components have explicit maintainers, reviewers, supported consumers, compatibility windows and validation commands, and neither consuming widget imports another remote.
- Cross-domain reuse is proven by the shared instrument panel across the two pilot domains.

### Negative

- Source paths are deeper, so relative imports, widget-local Playwright config paths and docs links need the extra directory level.
- Adding a widget now requires a registry-backed project ID, `sync-manifest`, `sync-codeowners` and `projects:check`.
- The repository temporarily supports both flat and nested directories in the inventory so legacy tooling can still detect flat tests and fixtures.
- Shared package changes require registry updates and running consumer validation commands in addition to the package build.

### Neutral

- Production widget catalogue, immutable release descriptors and compatibility ranges remain Phase 3 work; the checked-in manifest and `./Metadata` discovery stay preview mechanisms.
- The shared instrument panel is a pilot promotion; future shared components follow the same registry and `createSharedConfig()` path.

## References

- [Platform architecture](../platform-architecture.md)
- [Repository structure and team boundaries](../repository-structure.md)
- [Domain ownership](../../configuration/docs/domain-ownership.md)
- [Shared widget components](../shared-widget-components.md)
- [Instrument selection panel](../../libs/widget-kit/instrument/docs/instrument.md)
- [Local widget host](../../tools/local-widget-host/docs/local-widget-host.md)
- [Widget library generator](../../tools/widget-plugin/docs/widget-library.md)
- [ADR 0007](./0007-widget-remote-structure-generator-and-tests.md)
- [ADR 0008](./0008-local-widget-development-and-ports.md)
- [ADR 0022](./0022-project-registry-ownership-tags-and-codeowners.md)
