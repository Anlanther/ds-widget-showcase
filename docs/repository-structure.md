# Repository Structure and Team Boundaries

This document describes how the repository is organised, where code, configuration, tests and documentation belong, and how ownership maps to folders.
For how the parts work together at runtime, see [platform-architecture.md](./platform-architecture.md).
For domain, project and workflow ownership records, see [domain-ownership.md](../configuration/docs/domain-ownership.md).
For domain placement rules and pending onboarding, see [domain-onboarding.md](../configuration/docs/domain-onboarding.md).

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

| Path                                             | Contents and responsibility                                                                                                                                                                                                                                                     | Ownership                                                                                                               |
| ------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| `apps/showcase/`                                 | Core-owned host shell, app and workspace UX, widget loading, authorisation integration, session handling and host commands; no business widget imports.                                                                                                                         | Core (`team-core`); core example widgets belong to `showcase-examples`.                                                 |
| `apps/widgets/domain/widget-group/widget/`       | One Nx project and Module Federation remote per widget, grouped by domain and capability group, with its own `README.md`, `docs/` folder and optional widget-local E2E suite.                                                                                                   | The widget's registered project maintainers.                                                                            |
| `apps/widgets/domain/docs/`                      | Group docs hub for a widget domain; group folders have no `README.md`.                                                                                                                                                                                                          | The domain project maintainers through the docs hierarchy.                                                              |
| `libs/design-system/`                            | Generic UI packages, tokens, styles and icons with no domain or workbench business logic.                                                                                                                                                                                       | Core.                                                                                                                   |
| `libs/widget-kit/family/`                        | Shared widget components and toolkits with public inputs, outputs and slots, recorded in the owning project's `sharedPackages`.                                                                                                                                                 | The maintaining project recorded in the registry.                                                                       |
| `libs/widget-frame/`                             | Host-owned `app-widget-frame` workspace, window, and preview presentation chrome plus widget content layout primitives.                                                                                                                                                         | Core.                                                                                                                   |
| `libs/shared-state/`, `libs/interop/`            | Host/widget contracts, metadata helpers, persistence helpers, typed messaging, app channels and host commands.                                                                                                                                                                  | Core.                                                                                                                   |
| `libs/<domain>-service/` and other mock services | Domain models and mock API adapters. `date-service` is a core date utility; `research-service`, `portfolio-service`, `order-service` and `user-directory-service` are domain-owned; `instrument-service` and `chat-service` remain shared mock services without ownership tags. | Owning project when registered, otherwise core shared mock services.                                                    |
| `libs/testing-utils/`                            | Test seeding and shared test support.                                                                                                                                                                                                                                           | Core.                                                                                                                   |
| `configuration/`                                 | Reviewed ownership, app category, app, composition, release, environment, host, launch-gate and measurement records.                                                                                                                                                            | Core rules with project-owned records as described in [domain-ownership.md](../configuration/docs/domain-ownership.md). |
| `tools/`                                         | Generators, registries, validation, local servers, release publishing, deployment and documentation checks.                                                                                                                                                                     | Core; domain teams invoke the tools rather than copy them.                                                              |
| `tests/`                                         | Concern-grouped Playwright specs, page objects, models, fixtures, utilities, release catalogue and resilience tests, deployment smoke tests and visual baselines.                                                                                                               | Core test infrastructure with specs owned by the workflow or project they cover.                                        |
| `docs/`                                          | Root-wide architecture, deployment, testing and workspace documentation, plus numbered ADRs in `docs/adr/`.                                                                                                                                                                     | Core with contributions from affected owners.                                                                           |
| `.github/`                                       | Generated `CODEOWNERS`, CI and deployment workflows, task instructions and the `.github/skills` symlink to `.agents/skills`.                                                                                                                                                    | Core.                                                                                                                   |
| `.agents/skills/`                                | Source of repository agent skills; edit these files rather than the `.github/skills` symlink.                                                                                                                                                                                   | Core.                                                                                                                   |

## Applications and widget layout

`apps/showcase` is the single host application.
It owns app and workspace navigation, layout, shared chrome, theme, density, access presentation and host commands.
It consumes design system components and shared contracts, and it loads widget remotes only at runtime.

Each widget remote lives under `apps/widgets/<domain>/<widget-group>/<widget>` and exposes `./Widget` and `./Metadata`.
Its metadata file declares display metadata, frame defaults with `frame`, and compatibility capabilities: `publishes`, `subscribes`, `hostContractRange`, `requiredSingletons` and `stateSchemaVersion`.
Its main component uses the content-only single `host` input, renders content inside `app-widget-content`, keeps transient state in signals, and persists widget-owned state through `WidgetStateService`; the host owns `app-widget-frame`.
Its generated README, docs index and widget docs stay with the package; widget-local Playwright suites live beside the widget when the widget owns one.
See [widget-onboarding.md](../configuration/docs/widget-onboarding.md) for the full creation checklist and [applications-and-widgets.md](./workspace-projects/applications-and-widgets.md) for the widget inventory and key paths.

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
See [domain-ownership.md](../configuration/docs/domain-ownership.md), [widget-lifecycle.md](../configuration/docs/widget-lifecycle.md) and [ADR 0005](./adr/0005-widget-layout-generator-local-development-and-tests.md) for the full layout and identity contract.

## Library layers and dependency direction

| Layer                   | Examples                                                                                         | May depend on                                                                                                                                 |
| ----------------------- | ------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------- |
| Design system packages  | `@design-system/*`                                                                               | Tokens, icons, styles and UI primitives only.                                                                                                 |
| Shared widget libraries | `@widget-kit/*`, `@widget-frame/widget-frame`                                                    | Design system, shared state, services and other widget libraries; not widget remotes, showcase or widget-frame where disallowed by tag rules. |
| Shared contracts        | `@interop/interop`, `@shared-state/shared-state`                                                 | Framework-agnostic utilities only; no UI, widget-kit, widget remote or showcase imports.                                                      |
| Services                | `@order-service/order-service`, `@research-service/research-service` and other service libraries | Framework and model dependencies; no UI, widget-kit, widget remote or showcase imports.                                                       |
| Widget remotes          | `apps/widgets/<domain>/<widget-group>/<widget>`                                                  | Design system, widget-kit, widget-frame, interop, shared-state and declared service libraries; never another widget remote or the host.       |
| Host                    | `apps/showcase`                                                                                  | Design system, widget-kit, widget-frame, interop, shared-state and declared service libraries; never a business widget source import.         |

The canonical tag table and enforcement rules live in [design-system-development.md](./design-system-development.md#dependency-boundaries).
`project:<id>` and `domain:<id>` tags classify ownership and are not import restrictions, so declared public libraries remain usable across domains.
Domain and project tags never grant data access.

## Configuration records

Reviewed configuration lives under `configuration/` and is validated by workspace tooling rather than read directly by widgets.

| Path                                                               | Record                                                                                                                                   | Validated by                                                 | Reference                                                                                                                |
| ------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------ |
| `configuration/projects/<project-id>.json`                         | Project ID, domain, maintainers, reviewers, supported environments, release approvers, integration suites, runbook and `sharedPackages`. | `npx nx run projects:check`, `projects:sync-codeowners`      | [domain-ownership.md](../configuration/docs/domain-ownership.md)                                                         |
| `configuration/domains/<domain-id>.json`                           | Controlled widget capability groups for each domain with a widget group record.                                                          | `npx nx run projects:check`                                  | [domain-ownership.md](../configuration/docs/domain-ownership.md)                                                         |
| `configuration/widgets/<widget-type>.json`                         | Reviewed widget lifecycle status, review date, and replace, merge or removal disposition.                                                | `npx nx run projects:check`                                  | [widget-lifecycle.md](../configuration/docs/widget-lifecycle.md)                                                         |
| `configuration/app-categories.json`                                | Canonical app category labels, default category and category-to-accent palette mapping.                                                  | `npx nx run projects:check`, `npx nx run local-backend:test` | [app-categories.md](../configuration/docs/app-categories.md)                                                             |
| `configuration/apps/<workflow-id>/app.json` and `composition.json` | Seeded app, workspace, placement and required-link definitions for a workflow.                                                           | `npx nx run projects:check`, `npx nx run local-backend:test` | [widget-onboarding.md](../configuration/docs/widget-onboarding.md), [recipes.md](../tools/local-backend/docs/recipes.md) |
| `configuration/host/runtime-profile.json`                          | Host contract version, installed shared-runtime singleton versions and approved remote origins.                                          | `npx nx run releases:check`, `npx nx run projects:check`     | [widget-release-model.md](../configuration/docs/widget-release-model.md)                                                 |
| `configuration/releases/<project-id>/<release-id>.json`            | Immutable project release descriptor with pinned widget entries, digests, compatibility and passed test evidence.                        | `npx nx run releases:check`                                  | [widget-release-model.md](../configuration/docs/widget-release-model.md)                                                 |
| `configuration/environments/<environment>/pointers.json`           | Seeded active release pointers for non-production environments.                                                                          | `npx nx run releases:check`                                  | [widget-release-model.md](../configuration/docs/widget-release-model.md)                                                 |
| `configuration/launch-gates.json`                                  | Required production gates, pilot evidence and approved production projects.                                                              | `npx nx run projects:check`                                  | [launch-gates.md](../configuration/docs/launch-gates.md)                                                                 |
| `configuration/measurements/pilot.json`                            | Reviewed cross-domain reuse, timing and catalogue request measurements.                                                                  | `npx nx run projects:check`                                  | [launch-gates.md](../configuration/docs/launch-gates.md)                                                                 |

## Workspace tooling and tests

| Path                                | Role                                                                                                                                                                                                                         | Main commands                                                                                               |
| ----------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| `tools/projects/`                   | Project registry, grouped widget inventory, domain widget groups, lifecycle records, ownership tags, widget metadata capabilities, app and composition fixtures, launch gates, pilot measurements and CODEOWNERS generation. | `npx nx run projects:check`, `projects:sync-codeowners`, `projects:test`                                    |
| `tools/releases/`                   | Host profile, release descriptors, environment pointers, compatibility, catalogue snapshots and immutable asset publication.                                                                                                 | `npx nx run releases:check`, `releases:test`, `node tools/releases/publish-release.mjs --descriptor <path>` |
| `tools/local-backend/`              | Local HTTP API for OAuth sessions, shared app and workspace catalog, compositions and publications, catalogue search, release records, widget lifecycle reporting and usage aggregation, and per-user state.                 | `npx nx run local-backend:serve`, `local-backend:test`                                                      |
| `tools/local-widget-host/`          | Local widget gateway, widget discovery, selected widget dev servers, development manifest generation and immutable release asset serving.                                                                                    | `npx nx run local-widget-host:serve`, `serve-widgets`, `sync-manifest`, `test`                              |
| `tools/ports/`                      | Shared port registry, widget port allocation, port validation and graph launcher.                                                                                                                                            | `npx nx run ports:check`, `ports:sync-devcontainer`, `npm run graph`                                        |
| `tools/widget-plugin/`              | Registry-backed `widget-library` generator with domain group validation and lifecycle record creation.                                                                                                                       | `npx nx g @workspace/widget-plugin:widget-library <name> --project <project-id> --group <widget-group>`     |
| `tools/docs-check/`                 | Docs index hierarchy, link, ADR, README pointer, project docs and dash validation.                                                                                                                                           | `npm run docs:check`, `npx nx run docs:test`                                                                |
| `tools/module-federation/`          | Shared singleton runtime config and Rspack Module Federation overrides.                                                                                                                                                      | Used by host and remote build configs.                                                                      |
| `tools/deploy/`, `tools/local-dev/` | Deployment environment resolution and publishing scripts; local server shutdown.                                                                                                                                             | `npm run stop:local`, deployment commands in [deployment.md](./deployment.md)                               |
| `.github/workflows/`                | CI checks and manual Showcase, Storybook and widget deployment workflows.                                                                                                                                                    | See [workflows.md](./workflows.md) and [deployment.md](./deployment.md)                                     |
| `tests/`                            | Concern-grouped root Playwright specs including shell, catalog, compositions, interop, widgets, examples, visual, release, deployment and storybook suites.                                                                  | `npm run test:e2e:plan`, `npm run test:e2e:affected`, `npm run test:visual`, `npm run test:release`         |

Node tooling tests run with `npm run test:tools`.
Root Playwright coverage and local server lifecycle rules live in [testing.md](./testing.md).

## Documentation layout

- `docs/index.md` is the root documentation index and links all root documents, numbered ADRs and group indexes.
- Group folders such as `apps/widgets/core`, `tools` or `configuration` own a `docs/index.md` hub and have no `README.md`; reviewed configuration record documentation lives under `configuration/docs/`.
- Every manifest-bearing app, library and tool package owns a `README.md` and a `docs/index.md`.
- Package READMEs point only at their own `docs/index.md`; the root README points at the root index.
- `npm run docs:check` validates the index hierarchy, local links, ADR rows, package README pointers, project docs coverage and dash style.

## Ownership and review boundaries

| Role                       | Owns                                                                                                                                                          | Review boundary                                                                                                                                                                    |
| -------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Core                       | Host, shared contracts, dependency rules, generators, validation tooling, repository documentation, launch gates and measurements, and core example widgets.  | Changes to the host, shared contracts, dependency rules, generators, launch gates, measurements or deployment policy require core review and affected owner review where relevant. |
| Widget project maintainers | Widget remotes, owned domain service libraries, project release evidence and project records.                                                                 | Domain-only changes require the owning project's review and automated host compliance checks instead of blanket core approval.                                                     |
| Workflow maintainers       | Shared composition definitions and reviewed `configuration/apps/<workflow-id>/` folders owned by their `ownerProjectId`, plus the workflow integration tests. | They can author and publish their compositions without gaining widget release rights over the widgets they reference.                                                              |
| Shared package maintainers | `libs/widget-kit/<family>` APIs, tests, docs, compatibility windows and supported consumers.                                                                  | Package maintainers record reviewers, supported consumers and consumer validation commands in the project registry.                                                                |

`.github/CODEOWNERS` is generated from project records, tagged project paths and workflow-owned app folders.
Run `npx nx run projects:sync-codeowners` after changing ownership records or app folders and `npx nx run projects:check` to validate the file.
Listing multiple teams in `CODEOWNERS` does not require each team to approve; use required status checks when multiple approvals are needed.
See [domain-ownership.md](../configuration/docs/domain-ownership.md) for the complete review and transfer policy.

## Where to make a change

| Task                                             | Start with                                                                                                                                                                             |
| ------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Add or move a widget remote                      | [widget-onboarding.md](../configuration/docs/widget-onboarding.md) and the `widget-manager` skill.                                                                                     |
| Register a project, domain or ownership transfer | [domain-ownership.md](../configuration/docs/domain-ownership.md) and [domain-onboarding.md](../configuration/docs/domain-onboarding.md).                                               |
| Share a component between widgets                | [shared-widget-components.md](./shared-widget-components.md) and the `widget-kit-manager` skill.                                                                                       |
| Add or change a service                          | [services.md](./workspace-projects/services.md) and the `mock-services-manager` skill.                                                                                                 |
| Add an interop message or channel behavior       | [message-catalog.md](../libs/interop/docs/message-catalog.md) and the `interop-manager` skill.                                                                                         |
| Seed an app, workspace or composition            | [widget-onboarding.md](../configuration/docs/widget-onboarding.md), [recipes.md](../tools/local-backend/docs/recipes.md) and [launch-gates.md](../configuration/docs/launch-gates.md). |
| Add or change an app category or accent mapping  | [app-categories.md](../configuration/docs/app-categories.md) and the `domain-manager` skill.                                                                                           |
| Create or promote a widget release               | [widget-release-model.md](../configuration/docs/widget-release-model.md), [releases.md](../tools/releases/docs/releases.md) and the `release-manager` skill.                           |
| Change deployment or production onboarding       | [deployment.md](./deployment.md), [workflows.md](./workflows.md), [launch-gates.md](../configuration/docs/launch-gates.md) and the `release-manager` skill.                            |
| Change host or widget behavior                   | [platform-architecture.md](./platform-architecture.md), [applications-and-widgets.md](./workspace-projects/applications-and-widgets.md) and [testing.md](./testing.md).                |
| Add or change documentation                      | [docs/index.md](./index.md) and the `doc-manager` skill.                                                                                                                               |

## Related documents

- [Platform architecture](./platform-architecture.md)
- [Domain, project and ownership model](../configuration/docs/domain-ownership.md)
- [Domain and project onboarding](../configuration/docs/domain-onboarding.md)
- [Workspace overview](./workspace.md)
- [Workspace projects](./workspace-projects.md)
- [Shared widget components](./shared-widget-components.md)
- [Design system development](./design-system-development.md)
- [Widget release model](../configuration/docs/widget-release-model.md)
- [GitHub Actions workflows](./workflows.md)
- [Testing conventions](./testing.md)
- [ADR 0008](./adr/0008-project-ownership-workflows-compositions-and-lifecycle.md)
- [ADR 0005](./adr/0005-widget-layout-generator-local-development-and-tests.md)
