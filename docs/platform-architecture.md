# Platform Architecture

Showcase is built around cross-domain composition.
A researcher can assemble a workspace from any compatible widgets they are authorised to use, regardless of which domain builds them or which team maintains them.
The repository keeps one Nx monorepo and one core-owned Showcase host so every widget follows the same rules without every change requiring a host release.

For directory placement, naming and team boundaries, see [repository-structure.md](./repository-structure.md).
For domain and project records and review rules, see [domain-ownership.md](../configuration/docs/domain-ownership.md).

## Core concepts

- **Domain** describes business responsibility and organises ownership and source taxonomy.
  Domain is not a permission rule and does not restrict where a widget can be placed.
- **Project** is the delivery and support record for artefacts.
  Maintainers, reviewers and release approvers can change on transfer without changing widget IDs, workspace references, catalogue URLs or asset namespaces.
- **Widget** is an independently built Module Federation remote with a stable identity.
  A workspace composes widgets and connects their interactions.
- **App** groups workspaces for a user-facing workflow and does not own every widget it uses or control their releases.
- **Workspace** is an app-scoped layout context where placements render and private widget channels are isolated.
- **Composition** is a shared versioned definition of app workspaces, stable placement IDs, layout and required message links, owned by a registered project and promoted by its workflow maintainers.

## Runtime shape

```mermaid
flowchart TB
    browser["Browser"] --> host["Showcase host"]
    host --> runtimeConfig["runtime-config.json"]
    host -->|"deployed catalogue URL"| catalogue["Access-filtered catalogue snapshot"]
    catalogue --> backend["Local backend API"]
    host -->|"preview manifest URL"| manifest["Generated development manifest"]
    manifest --> gateway["Local widget gateway"]
    host -->|"loads only rendered widgets"| remote["Widget remote"]
    gateway -->|"immutable release assets"| assets["Versioned release assets"]
    assets --> remote
    host --> backend
    host --> interop["Typed interop channels"]
    remote --> interop
    remote --> services["Domain and mock services"]
```

## Host and widget loading

The host owns app and workspace navigation, layout, shared chrome, theme, density, session presentation, access presentation and host commands.
It never imports a business widget source file.
Widget remotes expose `./Widget` and `./Metadata` and declare `frame`, `publishes`, `subscribes`, `hostContractRange`, `requiredSingletons` and `stateSchemaVersion` in their metadata.

There are two discovery paths:

- **Local preview** uses `apps/showcase/public/module-federation.manifest.json`.
  The manifest is generated from the validated widget inventory with `npx nx run local-widget-host:sync-manifest`.
  The local widget gateway fronts selected widget dev servers, and the host reads each remote's `./Metadata` expose during local discovery.
  This manifest is a local preview convenience and is never the deployed catalogue.
- **Deployed catalogue** is selected by `catalogueUrl` in runtime configuration.
  The host reads one data-only, access-filtered catalogue snapshot assembled from active project release descriptors, without executing remote code.
  It restricts remote entries with `allowedRemoteOrigins`, pins the catalogue revision for the shell session until reload, registers only approved non-disabled entries, and requests code only for rendered placements.

A disabled catalogue entry renders the `widget-unavailable` placeholder with its recorded reason while preserving the placement and persisted state.
A failed remote renders the retryable `widget-loading-error` placeholder without throwing or blocking sibling widgets or unrelated workspaces.
The host, frame and widget loading stages and their shared state recipe are documented in [loading-states.md](./loading-states.md).
The host checks `resource.error()` before reading `resource.value()` so a failed remote cannot throw during change detection.
Widgets can open another widget in a host-owned dialog through `HostCommandType.WidgetDialogOpen` (`widget.openDialog`) on `HostCommandService`.
The host resolves the target by stable `WidgetMetadata.type` through `WidgetCatalog`, renders it with `RemoteWidget` in a resizable `ds-dialog` above `sm`, keeps a bottom sheet below `sm`, passes optional read-only context through `host().dialog.context`, and prunes transient `dialog:<uuid>` state when the dialog closes; see [widget-dialogs.md](../apps/showcase/docs/widget-dialogs.md) and [ADR 0012](./adr/0012-widget-dialogs.md).

See [module-federation.md](../apps/showcase/docs/module-federation.md), [widget-metadata.md](../libs/shared-state/docs/widget-metadata.md), [ADR 0009](./adr/0009-deployments-releases-and-compatibility.md) and [ADR 0008](./adr/0008-project-ownership-workflows-compositions-and-lifecycle.md).

## State and backend separation

State is kept in separate ownership layers:

- **Shared backend records** hold the app and workspace catalog, shared composition definitions, environment composition publications, release descriptors, environment pointers, catalogue snapshots, disabled widget records and release audit history.
  The local backend seeds them from `configuration/` and restores them deterministically through `POST /api/dev/reset`.
- **Per-user state** holds workspace widget placements and layouts, generic widget state, app channel selections, favourites and preferences.
  Widget state and layouts key on app, workspace and placement identity so path moves and transfers preserve user state.
- **Widget-local transient state** stays in component signals.
  Persisted widget state uses the shared widget state contract instead of ad hoc storage.
- **Dialog widget state** is transient: `dialog:<uuid>` instances clear `SharedStateService` state and prune persisted widget-state slices when the dialog closes, and dialog size preferences stay in shell-session memory.

The backend enforces capabilities, workflow maintainer teams, release approver teams, session access rules and expected-revision writes.
Stale revisions return `409`, unauthorised writes return `403`, and validation failures return `400` with `details` without applying partial state.
The backend is the shared-definition authority, not a CMS; editorial publishing is not part of this platform model.
Mock domain services in `libs/*-service` simulate slow remote APIs with a random 1 to 3 second delay; production domain backends, identity, entitlements and storage remain launch-time integrations.

Shared composition layouts are authored and published separately from per-user workspace placements; the host renders each user's workspace placements and does not replace a live grid automatically.
Channel selection stays per app.
See [local-backend.md](../tools/local-backend/docs/local-backend.md), [state-management.md](../apps/showcase/docs/state-management.md) and the `state-management` skill.

## Interop and access

All cross-widget messaging, app channels and widget-to-host commands go through `@interop/interop`.
Messages use versioned wire values, for example `research.instrument-selected.v1`, and payloads stay minimal; never publish holdings, ratings, exposures or entitlements on shared channels.
Widget-to-host capabilities use typed `HostCommandType` values such as `app.open`, `navigation.setLocked`, `notification.show`, and `widget.openDialog`; opening a widget dialog does not add an interop message type.
Each widget declares `publishes` and `subscribes` capability metadata, which the registry validates against known interop wire values and composition authoring uses to derive required links.

Private app channels are workspace-scoped as `private:<appId>:<workspaceId>` so independent workspaces inside one app do not share private context.
Shared colour channels remain app-wide by design because they intentionally span workspaces and apps.
The channel selector stays per app and labels the private option as workspace-scoped.

Domain and project tags are ownership labels, not permission rules.
Access decisions come from backend capabilities, access rules, workflow maintainer team membership and release approver team membership.
A widget's presence or project tag grants no data access; each subscriber checks access at its own backend.

See [message-catalog.md](../libs/interop/docs/message-catalog.md), [channels-and-messaging.md](../libs/interop/docs/channels-and-messaging.md), [host-commands.md](../libs/interop/docs/host-commands.md), [auth-and-access.md](../apps/showcase/docs/auth-and-access.md) and [ADR 0003](./adr/0003-widget-remotes-contract-and-interop.md).

## Compositions and authoring

A shared composition definition stores stable app, workspace and placement IDs, layout inside the 12-column grid and required versioned message links identifying publishers, subscribers and wire versions.
Reviewed definitions live in `configuration/apps/<workflow-id>/composition.json` and are seeded into the local backend and separate environment publication records.

Workflow maintainer authority comes from the composition owner project's `maintainers` and `reviewers` teams.
Maintainers can create, import, export and publish compositions owned by their projects.
They never gain widget release rights, and publication requires access to the owner project while widget promotion stays with each widget project's release approvers.

Versioned export uses the `composition-export` envelope with `exportVersion: 1`, strips local revision metadata and compares canonical content so unchanged imports are idempotent.
Publication validates the complete definition against the candidate environment catalogue snapshot and the signed-in session before mutating state, rejecting unavailable or disabled widgets, hidden or locked app, workspace or widget references, invalid placements and unsupported or incompatible required links.
A successful publication records a separate monotonic `publicationRevision`, `definitionRevision`, validated `catalogueRevision`, publisher, approved teams and timestamp.
The `Compositions` page at `/compositions` provides access-filtered catalogue search, placement and required-link editing, versioned import and export, saving and environment publication.

See [compositions.md](../apps/showcase/docs/compositions.md), [widget-release-model.md](../configuration/docs/widget-release-model.md) and [ADR 0008](./adr/0008-project-ownership-workflows-compositions-and-lifecycle.md).

## Release model and deployment

Host and shared runtime, widget remotes, compositions and domain APIs release independently so a change in one stream does not force the others to rebuild.
Widget release records, record contracts, promotion and rollback rules live in [widget-release-model.md](../configuration/docs/widget-release-model.md).
Host compatibility is validated against the runtime profile and catalogue before activation, and rollback restores only the failed project's previous pointer when that release is current.
Build once, publish immutable assets under `dist/widgets-registry/widgets/<project>/<widget>/<version>/`, and promote the same artefacts through environments.
GitHub Pages deployments are demos and previews, not the production widget registry.
Production identity, hosting, storage, credentials, named release approvers and production promotion are launch decisions governed by [launch-gates.md](../configuration/docs/launch-gates.md); production approval requires passed `hosted-cross-domain-smoke` and `project-scoped-rollback` evidence.
See [deployment.md](./deployment.md), [releases.md](../tools/releases/docs/releases.md) and [ADR 0009](./adr/0009-deployments-releases-and-compatibility.md).

## Local development and CI

The local stack runs the backend on port `4400` with state in `tmp/local-backend/state.json`, the widget gateway on port `4300` and Showcase on port `4200`; run `npm run stop:local` before E2E suites when backend code, seeds, compositions, release fixtures or widget inventory change.
CI derives its E2E matrix from project records, ownership tags, compositions and shared package records through `tools/test-plan/plan-e2e.mjs`, runs affected suites per tier on pull requests and protected-branch pushes, narrows shell and workbench changes to the suites that mount the shell, and selects the full set for host bootstrap, shared runtime, inventory or unknown changes and on the nightly schedule.
Commands live in [workspace-commands.md](./workspace-commands.md), checks and CI coverage in [design-system-development.md](./design-system-development.md#checks-and-ci), dynamic E2E selection in [tools/test-plan/docs/plan-e2e.md](../tools/test-plan/docs/plan-e2e.md) and Playwright coverage in [testing.md](./testing.md).
Manual Showcase and Storybook deployments use the reusable build-and-deploy workflow for `github-pages` and `production`; configure the production hosting adapter before publishing to production.

## Rules every widget must follow

| Rule                                                                                                            | Enforcement                                                                                                                                                                                                                                                                                                            |
| --------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Use standard remote entry points, metadata and stable identity.                                                 | The registry-backed generator scaffolds `./Widget`, `./Metadata` and the single `host` input; the widget inventory and `projects:check` validate uniqueness, ownership, metadata schema, capabilities and compatibility fields; the host validates the published catalogue.                                            |
| Let the host own app and workspace navigation, layout, shared chrome, widget frames, theme, density and access. | Widgets render content with `app-widget-content`, use design tokens and typed content actions, never render `app-widget-frame`, mutate shell stores, set global styles, invent navigation routes or implement their own authentication; Playwright verifies host rendering, keyboard, compact layouts and load errors. |
| Keep interop and backend boundaries explicit.                                                                   | Use `@interop/interop`, `@shared-state/shared-state` and typed host commands; scope state by app, workspace and placement; domain services expose typed contracts; the backend enforces identity and access; a widget or project tag grants no data access.                                                            |
| Treat compatibility as versioned data, not just build success.                                                  | Release entries publish `hostContractRange`, `requiredSingletons` and `stateSchemaVersion`; `releases:check` validates them against the runtime profile; incompatible releases are rejected before activation; `loaded-first` sharing is a local preview convenience only.                                             |
| Run only approved code in the host.                                                                             | The deployed host reads a data-only catalogue, restricts remote origins, activates only reviewed immutable versioned artefacts from approved storage and rejects unapproved paths; independent deployment does not create a security sandbox.                                                                          |

## Platform boundaries

- Production identity, hosting, storage, credentials, named release approvers and production project onboarding are launch-time integrations; promote to production only after launch gates pass and approval is recorded.
- The host renders per-user workspace placements; shared composition layouts are authoring and publication records and are not applied to users' live grids automatically.
- Channel selection is per app, with private routing scoped to a workspace and shared colour channels spanning workspaces and apps.
- Widget release management uses backend APIs and audit records; lifecycle review uses the read-only Lifecycle console, and release administration has no dedicated UI.
- `libs/instrument-service` and `libs/chat-service` are shared mock services without `project:` or `domain:` ownership tags; move domain-specific fixtures into a domain service before assigning ownership.
- Shared package `consumerValidation` commands and `consumerSuites` live in the project registry; E2E selection triggers `consumerSuites` for shared package changes, and CI runs shared lint, build, tooling and registry checks.
- Host compatibility is gated against `configuration/host/runtime-profile.json` and the deployed catalogue; production activation must mount candidate artefacts against live host builds and the deployed widget matrix.
- Composition authoring and publication use the local backend state contract; configure production persistence, identity, named approvers and storage before enabling production authoring.
- Pilot timing measurements are local observations with review budgets rather than production service-level objectives; release catalogue tests assert deterministic request counts and remote failure isolation.
- Domain and project onboarding status, including domains without registered projects or widget consumers, lives in [domain-onboarding.md](../configuration/docs/domain-onboarding.md).

## Related documents

- [Repository structure and team boundaries](./repository-structure.md)
- [Domain, project and ownership model](../configuration/docs/domain-ownership.md)
- [Domain and project onboarding](../configuration/docs/domain-onboarding.md)
- [Widget release model](../configuration/docs/widget-release-model.md)
- [Widget lifecycle](../configuration/docs/widget-lifecycle.md)
- [Launch gates and pilot measurements](../configuration/docs/launch-gates.md)
- [Deployment](./deployment.md)
- [Identifiers](./identifiers.md)
- [Testing conventions](./testing.md)
- [Local backend](../tools/local-backend/docs/local-backend.md)
- [Module Federation host](../apps/showcase/docs/module-federation.md)
- [Widget dialogs](../apps/showcase/docs/widget-dialogs.md)
- [Composition authoring](../apps/showcase/docs/compositions.md)
- [ADR 0008](./adr/0008-project-ownership-workflows-compositions-and-lifecycle.md)
- [ADR 0012](./adr/0012-widget-dialogs.md)
- [ADR 0005](./adr/0005-widget-layout-generator-local-development-and-tests.md)
- [ADR 0009](./adr/0009-deployments-releases-and-compatibility.md)
