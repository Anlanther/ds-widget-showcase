# Repository Structure

How the repository is organised, where code, configuration, tests and documentation belong, and how ownership maps to folders.
For the runtime view of these parts, see [platform-architecture.md](./platform-architecture.md).
For ownership and review boundaries, see [team-boundaries.md](./team-boundaries.md).
For ownership records, placement rules and reviewed configuration, see [domain-ownership.md](../configuration/docs/domain-ownership.md), [domain-onboarding.md](../configuration/docs/domain-onboarding.md) and [configuration-records.md](../configuration/docs/configuration-records.md).

## Repository layout

The workspace is one Nx monorepo with one core-owned Angular Module Federation host, domain-nested widget remotes, reusable libraries, reviewed configuration records, workspace tooling and Playwright suites.

```mermaid
flowchart TD
    repo["ds-widget-showcase"] --> apps["apps"]
    repo --> libs["libs"]
    repo --> configuration["configuration"]
    repo --> tools["tools"]
    repo --> tests["tests"]
    repo --> docs["docs"]
    apps --> showcase["showcase - core-owned host"]
    apps --> widgets["widgets/domain/group/widget - one remote per widget"]
    libs --> designSystem["design-system - generic UI, tokens, styles, icons"]
    libs --> widgetKit["widget-kit - shared widget components and toolkits"]
    libs --> contracts["widget-frame, shared-state, interop, testing-utils"]
    libs --> services["domain and shared mock services"]
    configuration --> projectRecords["projects - ownership records"]
    configuration --> domainGroups["domains - controlled widget groups"]
    configuration --> widgetLifecycle["widgets - lifecycle and disposition records"]
    configuration --> appCategories["app-categories - canonical categories and accent mapping"]
    configuration --> appSeeds["apps - app and composition fixtures"]
    configuration --> releaseRecords["releases, environments and host profile"]
    configuration --> governance["launch gates and pilot measurements"]
    tools --> tooling["project, release, backend, gateway, port, generator and docs tooling"]
```

## Directory responsibilities

- `apps/showcase/`: core-owned host shell for app and workspace UX, widget loading, auth integration, session handling and host commands; no business widget imports. Owned by core; core example widgets belong to `showcase-examples`.
- `apps/widgets/<domain>/<group>/<widget>/`: one Nx project and Module Federation remote per widget, with its own `README.md`, `docs/` folder and optional widget-local E2E suite. Owned by the widget's registered project maintainers.
- `apps/widgets/<domain>/docs/`: group docs hub for a widget domain; group folders have no `README.md`. Maintained by the domain project maintainers through the docs hierarchy.
- `libs/design-system/`: generic UI packages, tokens, styles and icons with no domain or workbench business logic. Owned by core.
- `libs/widget-kit/<family>/`: shared widget components and toolkits with explicit inputs, outputs and slots, recorded in the owning project's `sharedPackages`. Owned by the maintaining project in the registry.
- `libs/widget-frame/`: host-owned `app-widget-frame` chrome and widget content layout primitives. Owned by core.
- `libs/shared-state/`, `libs/interop/`: host/widget contracts, metadata and persistence helpers, typed messaging, app channels and host commands. Owned by core.
- `libs/<domain>-service/`: mock API adapters and domain models. `date-service` is a core date utility; `research-service`, `portfolio-service`, `order-service` and `user-directory-service` are domain-owned; `instrument-service` and `chat-service` are shared mocks without ownership tags. Owned by the owning project when registered, otherwise core.
- `libs/testing-utils/`: test seeding and shared test support. Owned by core.
- `configuration/`: reviewed ownership, app category, app, composition, release, environment, host, launch-gate and measurement records. Core rules with project-owned records per [domain-ownership.md](../configuration/docs/domain-ownership.md).
- `tools/`: generators, registries, validation, local servers, release publishing, deployment and docs checks. Core; domain teams invoke tools rather than copy them.
- `tests/`: concern-grouped Playwright specs, page objects, models, fixtures, utilities, release catalogue, resilience and deployment smoke tests, and visual baselines. Core test infrastructure; specs belong to the workflow or project they cover.
- `docs/`: root-wide architecture, deployment, testing and workspace docs plus numbered ADRs in `docs/adr/`. Core with contributions from affected owners.
- `.github/`: generated `CODEOWNERS`, CI and deployment workflows, task instructions, and the `.github/skills` symlink to `.agents/skills`. Owned by core.
- `.agents/skills/`: source of repository agent skills; edit these files, not the `.github/skills` symlink. Owned by core.

## Applications and widget layout

`apps/showcase` is the single host application.
It owns app and workspace navigation, layout, shared chrome, theme, density, access presentation and host commands, consumes design system components and shared contracts, and loads widget remotes only at runtime.

Each widget remote lives under `apps/widgets/<domain>/<widget-group>/<widget>` and exposes `./Widget` and `./Metadata`.
Its metadata declares display metadata, frame defaults with `frame`, and compatibility capabilities: `publishes`, `subscribes`, `hostContractRange`, `requiredSingletons` and `stateSchemaVersion`.
Its main component takes the content-only single `host` input, renders inside `app-widget-content`, keeps transient state in signals and persists widget-owned state through `WidgetStateService`; the host owns `app-widget-frame`.
The generated README, docs index and widget docs stay with the package, and widget-local Playwright suites live beside the widget when it owns one.
See [widget-onboarding.md](../configuration/docs/widget-onboarding.md) for the creation checklist, [applications-and-widgets.md](./workspace-projects/applications-and-widgets.md) for the widget inventory and [module-federation.md](../apps/showcase/docs/module-federation.md) for the host loading contract.

### Stable identity and naming

Keep these identifiers stable through path moves, ownership transfers and maintainer changes:

- Nx project name `widgets-<widget-name>`.
- Widget type ID in the metadata `type` field.
- Module Federation container name `widgets_<snake_case_name>`.
- Widget dev server port allocated from the shared inventory.
- Build output path `dist/apps/widgets/<widget-name>/browser`.
- Built-in app IDs, workspace keys and placement IDs stored in compositions or per-user state.

The generator requires `--project` and `--group`, creates the lifecycle record, and does not edit host files.
The shared widget inventory requires grouped `apps/widgets/<domain>/<widget-group>/<widget>` paths and rejects unregistered groups or duplicate Nx project, widget type, container or port entries.
Regenerate the local development manifest and CODEOWNERS with explicit commands instead of editing them by hand.
See [domain-ownership.md](../configuration/docs/domain-ownership.md), [widget-lifecycle.md](../configuration/docs/widget-lifecycle.md) and [ADR 0005](./adr/0005-widget-layout-generator-local-development-and-tests.md) for the layout and identity contract.

## Library layers and dependency direction

| Layer                                                                   | May depend on                                                                                                                                 |
| ----------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| Design system (`@design-system/*`)                                      | Tokens, icons, styles and UI primitives only.                                                                                                 |
| Shared widget libraries (`@widget-kit/*`, `@widget-frame/widget-frame`) | Design system, shared state, services and other widget libraries; not widget remotes, showcase or widget-frame where disallowed by tag rules. |
| Shared contracts (`@interop/interop`, `@shared-state/shared-state`)     | Framework-agnostic utilities only; no UI, widget-kit, widget remote or showcase imports.                                                      |
| Services (`libs/<domain>-service/`)                                     | Framework and model dependencies; no UI, widget-kit, widget remote or showcase imports.                                                       |
| Widget remotes (`apps/widgets/<domain>/<group>/<widget>`)               | Design system, widget-kit, widget-frame, interop, shared-state and declared services; never another widget remote or the host.                |
| Host (`apps/showcase`)                                                  | Design system, widget-kit, widget-frame, interop, shared-state and declared services; never a business widget source import.                  |

The canonical tag table and enforcement rules live in [design-system-development.md](./design-system-development.md#dependency-boundaries).
`project:<id>` and `domain:<id>` tags classify ownership and are not import restrictions, so declared public libraries remain usable across domains.
Domain and project tags never grant data access.

## Documentation layout

- `docs/index.md` is the root documentation index and links all root documents, numbered ADRs and group indexes.
- Group folders such as `apps/widgets/core`, `tools` or `configuration` own a `docs/index.md` hub and have no `README.md`; reviewed configuration record documentation lives under `configuration/docs/`.
- Every manifest-bearing app, library and tool package owns a `README.md` and a `docs/index.md`.
- Package READMEs point only at their own `docs/index.md`; the root README points at the root index.
- `npm run docs:check` validates the index hierarchy, local links, ADR rows, package README pointers, project docs coverage and dash style.

## Related documents

- [Platform architecture](./platform-architecture.md)
- [Workspace overview](./workspace.md)
- [Workspace projects](./workspace-projects.md)
- [Shared widget components](./shared-widget-components.md)
- [Design system development](./design-system-development.md)
- [Widget release model](../configuration/docs/widget-release-model.md)
- [GitHub Actions workflows](./workflows.md)
- [Testing conventions](./testing.md)
- [ADR 0008](./adr/0008-project-ownership-workflows-compositions-and-lifecycle.md)
- [ADR 0005](./adr/0005-widget-layout-generator-local-development-and-tests.md)
