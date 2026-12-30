# Platform Architecture

Showcase is built around cross-domain composition: a researcher assembles a workspace from any compatible widgets they are authorised to use, regardless of which domain builds them or which team maintains them.
One Nx monorepo and one core-owned Showcase host keep every widget on the same rules without a host release for every change.
For directory placement and team boundaries, see [repository-structure.md](./repository-structure.md); for domain and project records, see [domain-ownership.md](../configuration/docs/domain-ownership.md).

## Core concepts

- **Domain** is business responsibility and ownership taxonomy, not a permission rule, and does not restrict where a widget can be placed.
- **Project** is the delivery and support record for artefacts; maintainers, reviewers and release approvers change on transfer without changing widget IDs, workspace references, catalogue URLs or asset namespaces.
- **Widget** is an independently built Module Federation remote with a stable identity; a workspace composes widgets and connects their interactions.
- **App** groups workspaces for a user-facing workflow without owning every widget it uses or controlling their releases.
- **Workspace** is an app-scoped layout context where placements render and private widget channels are isolated.
- **Composition** is a shared versioned definition of app workspaces, placement IDs, layout and required message links, promoted by the owning project's workflow maintainers.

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

The host owns the shell - app and workspace navigation, layout, shared chrome, theme, density, session and access presentation, host commands - and never imports a business widget source file.
Widget remotes expose `./Widget` and `./Metadata` and declare `frame`, `publishes`, `subscribes`, `hostContractRange`, `requiredSingletons` and `stateSchemaVersion` in their metadata.
Widgets are discovered through two paths:

- **Local preview** uses `apps/showcase/public/module-federation.manifest.json`, generated from the validated widget inventory with `npx nx run local-widget-host:sync-manifest`; the local gateway fronts selected widget dev servers and the host reads each remote's `./Metadata` expose. This manifest is never the deployed catalogue.
- **Deployed catalogue** is selected by `catalogueUrl` in runtime configuration.
  The host reads one data-only, access-filtered snapshot assembled from active project release descriptors without executing remote code, restricts remote entries with `allowedRemoteOrigins`, pins the revision for the session until reload, registers only approved non-disabled entries and requests code only for rendered placements.

A disabled catalogue entry renders the `widget-unavailable` placeholder with its recorded reason while preserving the placement and persisted state; a failed remote renders the retryable `widget-loading-error` placeholder without throwing or blocking sibling widgets or unrelated workspaces.
Widgets open another widget in a host-owned dialog through `HostCommandType.WidgetDialogOpen` (`widget.openDialog`) on `HostCommandService`, which resolves the target by `WidgetMetadata.type` and prunes transient `dialog:<uuid>` state on close.
See [module-federation.md](../apps/showcase/docs/module-federation.md), [loading-states.md](./loading-states.md), [widget-dialogs.md](../apps/showcase/docs/widget-dialogs.md), [widget-metadata.md](../libs/shared-state/docs/widget-metadata.md), [ADR 0009](./adr/0009-deployments-releases-and-compatibility.md) and [ADR 0008](./adr/0008-project-ownership-workflows-compositions-and-lifecycle.md).

## State and backend separation

State is kept in separate ownership layers:

- **Shared backend records** hold the app and workspace catalog, shared composition definitions, environment publications, release descriptors and environment pointers, catalogue snapshots, disabled widget records and release audit history; the local backend seeds them from `configuration/` and restores them deterministically through `POST /api/dev/reset`.
- **Per-user state** holds workspace widget placements and layouts, generic widget state, app channel selections, favourites and preferences; widget state and layouts key on app, workspace and placement identity so path moves and transfers preserve user state.
- **Widget-local transient state** stays in component signals; persisted widget state uses the shared widget state contract instead of ad hoc storage.
- **Dialog widget state** is transient: `dialog:<uuid>` instances clear `SharedStateService` state and prune persisted widget-state slices when the dialog closes; dialog size preferences stay in shell-session memory.

The backend enforces capabilities, workflow maintainer teams, release approver teams, session access rules and expected-revision writes: stale revisions return `409`, unauthorised writes return `403`, and validation failures return `400` with `details` without applying partial state.
The backend is the shared-definition authority, not a CMS; editorial publishing is not part of this platform model.
Mock domain services in `libs/*-service` simulate slow APIs with a random 1 to 3 second delay; production domain backends, identity, entitlements and storage remain launch-time integrations.
See [local-backend.md](../tools/local-backend/docs/local-backend.md), [state-management.md](../apps/showcase/docs/state-management.md), [state-ownership.md](../apps/showcase/docs/state-ownership.md) and the `state-management` skill.

## Interop and access

All cross-widget messaging, app channels and widget-to-host commands go through `@interop/interop`.
Messages use versioned wire values, for example `research.instrument-selected.v1`, and payloads stay minimal; never publish holdings, ratings, exposures or entitlements on shared channels.
Widget-to-host capabilities use typed `HostCommandType` values such as `app.open`, `navigation.setLocked`, `notification.show` and `widget.openDialog`; a widget dialog adds no interop message type.
Each widget declares `publishes` and `subscribes` metadata, which the registry validates against known wire values and composition authoring uses to derive required links.
Private app channels are workspace-scoped as `private:<appId>:<workspaceId>`; shared colour channels remain app-wide by design.

Domain and project tags are ownership labels, not permission rules.
Access decisions come from backend capabilities, access rules, workflow maintainer team membership and release approver team membership; a widget's presence or project tag grants no data access, so each subscriber checks access at its own backend.
See [message-catalog.md](../libs/interop/docs/message-catalog.md), [channels-and-messaging.md](../libs/interop/docs/channels-and-messaging.md), [host-commands.md](../libs/interop/docs/host-commands.md), [auth-and-access.md](../apps/showcase/docs/auth-and-access.md) and [ADR 0003](./adr/0003-widget-remotes-contract-and-interop.md).

## Compositions and authoring

A shared composition definition stores stable app, workspace and placement IDs, layout in the 12-column grid and required versioned message links naming publishers, subscribers and wire versions.
Reviewed definitions live in `configuration/apps/<workflow-id>/composition.json` and seed the local backend and separate environment publication records.

Workflow maintainer authority comes from the composition owner project's `maintainers` and `reviewers` teams; maintainers can author, import, export and publish compositions owned by their projects but gain no widget release rights, because widget promotion stays with each widget project's release approvers.
Publication validates the full definition against the candidate environment catalogue snapshot and the signed-in session before mutating state, rejecting unavailable or disabled widgets, hidden or locked references, invalid placements and unsupported required links.
The `Compositions` page at `/compositions` covers catalogue search, placement and required-link editing, import and export, saving and environment publication.
See [compositions.md](../apps/showcase/docs/compositions.md), [widget-release-model.md](../configuration/docs/widget-release-model.md) and [ADR 0008](./adr/0008-project-ownership-workflows-compositions-and-lifecycle.md).

## Release model and deployment

Host and shared runtime, widget remotes, compositions and domain APIs release independently, so a change in one stream does not rebuild the others.
Build once, publish immutable assets under `dist/widgets-registry/widgets/<project>/<widget>/<version>/`, and promote the same artefacts through environments.
Host compatibility is validated against the runtime profile and catalogue before activation, and rollback restores only the failed project's previous pointer when that release is current.
GitHub Pages deployments are demos and previews, not the production widget registry; production identity, hosting, storage, credentials, named release approvers and promotion are launch decisions governed by [launch-gates.md](../configuration/docs/launch-gates.md), with production approval requiring passed `hosted-cross-domain-smoke` and `project-scoped-rollback` evidence.
See [deployment.md](./deployment.md), [releases.md](../tools/releases/docs/releases.md), [widget-release-model.md](../configuration/docs/widget-release-model.md) and [ADR 0009](./adr/0009-deployments-releases-and-compatibility.md).

## Local development and CI

The local stack runs the backend on port `4400` with state in `tmp/local-backend/state.json`, the widget gateway on port `4300` and Showcase on port `4200`; run `npm run stop:local` before E2E suites when backend code, seeds, compositions, release fixtures or widget inventory change.
CI derives its E2E matrix from project records, ownership tags, compositions and shared package records through `tools/test-plan/plan-e2e.mjs`, runs affected suites per tier on pull requests and protected-branch pushes, and selects the full set for host bootstrap, shared runtime, inventory or unknown changes and for the nightly schedule.
Commands live in [workspace-commands.md](./workspace-commands.md), checks and CI coverage in [design-system-development.md](./design-system-development.md#checks-and-ci), dynamic E2E selection in [plan-e2e.md](../tools/test-plan/docs/plan-e2e.md) and Playwright coverage in [testing.md](./testing.md).

## Rules every widget must follow

- **Standard remote entry points, metadata and stable identity.** The registry-backed generator scaffolds `./Widget`, `./Metadata` and the single `host` input; the widget inventory and `projects:check` validate uniqueness, ownership, metadata schema, capabilities and compatibility fields.
- **Host-owned shell.** Widgets render content with `app-widget-content` and use design tokens and typed content actions; they never render `app-widget-frame`, mutate shell stores, set global styles, invent navigation routes or implement their own authentication.
- **Explicit interop and backend boundaries.** Use `@interop/interop`, `@shared-state/shared-state` and typed host commands; scope state by app, workspace and placement; domain services expose typed contracts; the backend enforces identity and access; tags grant no data access.
- **Compatibility as versioned data.** Release entries publish `hostContractRange`, `requiredSingletons` and `stateSchemaVersion`; `releases:check` validates them against the runtime profile and rejects incompatible releases before activation; `loaded-first` sharing is a local preview convenience only.
- **Only approved code in the host.** The deployed host reads a data-only catalogue, restricts remote origins, activates only reviewed immutable versioned artefacts from approved storage and rejects unapproved paths; independent deployment is not a security sandbox.

## Platform boundaries

- Shared composition layouts are authoring and publication records; the host renders per-user workspace placements and never applies a shared layout to a live grid automatically.
- Channel selection stays per app, with private routing scoped to a workspace and shared colour channels spanning workspaces and apps.
- Widget release management uses backend APIs and audit records; lifecycle review uses the read-only Lifecycle console, and release administration has no dedicated UI.
- Shared package `consumerValidation` commands and `consumerSuites` live in the project registry; E2E selection triggers `consumerSuites` for shared package changes, and CI runs shared lint, build, tooling and registry checks.
- Composition authoring and publication use the local backend state contract; configure production persistence, identity, named approvers and storage before enabling production authoring.
- Domain and project onboarding status, including domains without registered projects or widget consumers, lives in [domain-onboarding.md](../configuration/docs/domain-onboarding.md).

## Related documents

- [Repository structure](./repository-structure.md)
- [Widget lifecycle](../configuration/docs/widget-lifecycle.md)
- [Identifiers](./identifiers.md)
- [Testing conventions](./testing.md)
- [ADR 0005](./adr/0005-widget-layout-generator-local-development-and-tests.md)
