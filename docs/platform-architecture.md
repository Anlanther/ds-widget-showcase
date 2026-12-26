# Platform Architecture

Showcase is built around cross-domain composition.
A researcher can assemble a workspace from any compatible widgets they are authorised to use, regardless of which domain builds them or which team maintains them.
The repository keeps one Nx monorepo and one core-owned Showcase host so every widget follows the same rules without every change requiring a host release.

For directory placement, naming and team boundaries, see [repository-structure.md](./repository-structure.md).
For domain and project records and review rules, see [domain-ownership.md](./domain-ownership.md).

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
Widget remotes expose `./Widget` and `./Metadata` and declare `publishes`, `subscribes`, `hostContractRange`, `requiredSingletons` and `stateSchemaVersion` in their metadata.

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
The host checks `resource.error()` before reading `resource.value()` so a failed remote cannot throw during change detection.

See [module-federation.md](../apps/showcase/docs/module-federation.md), [widget-metadata.md](../libs/shared-state/docs/widget-metadata.md), [ADR 0026](./adr/0026-deployed-widget-catalogue-and-per-project-release-pointers.md) and [ADR 0031](./adr/0031-workflow-expansion-launch-gates-and-pilot-measurements.md).

## State and backend separation

State is kept in separate ownership layers:

- **Shared backend records** hold the app and workspace catalog, shared composition definitions, environment composition publications, release descriptors, environment pointers, catalogue snapshots, disabled widget records and release audit history.
  The local backend seeds them from `configuration/` and restores them deterministically through `POST /api/dev/reset`.
- **Per-user state** holds workspace widget placements and layouts, generic widget state, app channel selections, favourites and preferences.
  Widget state and layouts key on app, workspace and placement identity so path moves and transfers preserve user state.
- **Widget-local transient state** stays in component signals.
  Persisted widget state uses the shared widget state contract instead of ad hoc storage.

The backend enforces capabilities, workflow maintainer teams, release approver teams, session access rules and expected-revision writes.
Stale revisions return `409`, unauthorised writes return `403`, and validation failures return `400` with `details` without applying partial state.
The backend is the shared-definition authority, not a CMS; editorial publishing is not part of this platform model.
Mock domain services in `libs/*-service` simulate slow remote APIs with a random 1 to 3 second delay; production domain backends, identity, entitlements and storage remain launch-time integrations.

Shared composition layouts are authored and published, but the host currently renders per-user workspace placements rather than automatically replacing every user's live grid.
Channel selection remains per app.
See [local-backend.md](../tools/local-backend/docs/local-backend.md), [state-management.md](../apps/showcase/docs/state-management.md) and the `state-management` skill.

## Interop and access

All cross-widget messaging, app channels and widget-to-host commands go through `@interop/interop`.
Messages use versioned wire values, for example `research.instrument-selected.v1`, and payloads stay minimal; never publish holdings, ratings, exposures or entitlements on shared channels.
Each widget declares `publishes` and `subscribes` capability metadata, which the registry validates against known interop wire values and composition authoring uses to derive required links.

Private app channels are workspace-scoped as `private:<appId>:<workspaceId>` so independent workspaces inside one app do not share private context.
Shared colour channels remain app-wide by design because they intentionally span workspaces and apps.
The channel selector stays per app and labels the private option as workspace-scoped.

Domain and project tags are ownership labels, not permission rules.
Access decisions come from backend capabilities, access rules, workflow maintainer team membership and release approver team membership.
A widget's presence or project tag grants no data access; each subscriber checks access at its own backend.

See [message-catalog.md](../libs/interop/docs/message-catalog.md), [channels-and-messaging.md](../libs/interop/docs/channels-and-messaging.md), [auth-and-access.md](../apps/showcase/docs/auth-and-access.md), [ADR 0023](./adr/0023-versioned-interop-contracts-and-capability-metadata.md) and [ADR 0030](./adr/0030-workspace-scoped-private-channel-routing.md).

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

See [compositions.md](../apps/showcase/docs/compositions.md), [widget-release-model.md](./widget-release-model.md), [ADR 0024](./adr/0024-shared-composition-definitions-and-revisioned-authoring.md) and [ADR 0029](./adr/0029-workflow-maintainer-composition-authoring-and-promotion.md).

## Release model and deployment

Release streams stay independent:

| Release stream          | Owner and promotion unit                                                                                                                             | Independent from                                                                                 |
| ----------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------ |
| Host and shared runtime | Core promotes a host build with its compatible runtime profile and validates it against pinned project releases before advancing.                    | A host change does not rebuild every widget; teams normally release against the existing host.   |
| Widget remotes          | Domain projects build each affected remote once, publish immutable versioned assets and promote a release descriptor pinning tested widget versions. | Separate asset paths and per-project environment pointers allow targeted promotion and rollback. |
| Compositions            | Workflow maintainers promote versioned composition definitions after catalogue, access and interop validation.                                       | Composition changes need no host build and no release rights over dependent widgets.             |
| Domain APIs             | Owning teams release services and migrations through their own pipeline and keep compatibility with deployed widgets.                                | Rolling back a widget never rolls back shared data.                                              |

Widget release records are data-only and immutable:

- `configuration/host/runtime-profile.json` records the host contract version, installed singleton versions and approved remote origins.
- `configuration/releases/<project-id>/<release-id>.json` records build commit, passed integration-suite evidence, immutable remote-entry URLs, digests, display metadata, compatibility ranges and state schema versions.
- `configuration/environments/<environment>/pointers.json` records one active release per project and environment.
- The local backend serves one revisioned, access-filtered catalogue snapshot per environment, supports revision-checked promotion and project-scoped rollback, and keeps an audited disable and restore control.

Host compatibility is validated against the runtime profile and catalogue before activation.
Rollback restores only the failed project's previous pointer when the failed release is still current, leaving concurrent successful promotions intact.
Build once, publish immutable assets under `dist/widgets-registry/widgets/<project>/<widget>/<version>/`, then promote the same artefacts across non-production environments and, after launch decisions, production.
GitHub Pages deployments remain demos and previews rather than the production widget registry.

Production identity, hosting, storage, credentials, named release approvers and production promotion remain explicit launch decisions.
`configuration/launch-gates.json` requires passed `hosted-cross-domain-smoke` and `project-scoped-rollback` evidence before any project can be approved for production, and its approved project list stays empty until those decisions are made.

See [widget-release-model.md](./widget-release-model.md), [deployment.md](./deployment.md), [launch-gates.md](./launch-gates.md), [releases.md](../tools/releases/docs/releases.md) and [ADR 0027](./adr/0027-release-compatibility-policy.md).

## Local development and CI

Start the local stack in separate terminals:

```sh
npx nx run local-backend:serve
npx nx run local-widget-host:serve
npx nx run showcase:local
npx nx run local-widget-host:serve-widgets --widgets=send-message,receive-message
```

The local backend serves `/api` on port `4400` and persists state in `tmp/local-backend/state.json`.
The local widget gateway serves the combined development manifest, selected widget remotes and immutable release assets on port `4300`.
Showcase runs on port `4200` and proxies `/api` to the backend.
Run `npm run stop:local` before E2E suites when backend code, seeds, compositions, release fixtures or widget inventory changed.

CI runs token generation checks, the project registry and CODEOWNERS check, release validation, port validation, interop documentation checks, documentation checks, workspace tooling tests, lint, style lint and a full build.
Playwright coverage includes the root visual suite, release catalogue suite, research workspace, composition authoring, workflow expansion, trading execution and mobile coverage, plus widget-local suites where present.
Manual Showcase and Storybook deployments use the reusable build-and-deploy workflow for `github-pages` and `production` environments; production publishing remains a placeholder.

See [workspace-commands.md](./workspace-commands.md), [testing.md](./testing.md), [deployment.md](./deployment.md) and [design-system-development.md](./design-system-development.md#checks-and-ci).

## Rules every widget must follow

| Rule                                                                                             | Enforcement                                                                                                                                                                                                                                                                 |
| ------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Use standard remote entry points, metadata and stable identity.                                  | The registry-backed generator scaffolds `./Widget`, `./Metadata` and the single `host` input; the widget inventory and `projects:check` validate uniqueness, ownership, metadata schema, capabilities and compatibility fields; the host validates the published catalogue. |
| Let the host own app and workspace navigation, layout, shared chrome, theme, density and access. | Widgets use the approved frame, design tokens and typed actions, never mutate shell stores, set global styles, invent navigation routes or implement their own authentication; Playwright verifies host rendering, keyboard, compact layouts and load errors.               |
| Keep interop and backend boundaries explicit.                                                    | Use `@interop/interop`, `@shared-state/shared-state` and typed host commands; scope state by app, workspace and placement; domain services expose typed contracts; the backend enforces identity and access; a widget or project tag grants no data access.                 |
| Treat compatibility as versioned data, not just build success.                                   | Release entries publish `hostContractRange`, `requiredSingletons` and `stateSchemaVersion`; `releases:check` validates them against the runtime profile; incompatible releases are rejected before activation; `loaded-first` sharing is a local preview convenience only.  |
| Run only approved code in the host.                                                              | The deployed host reads a data-only catalogue, restricts remote origins, activates only reviewed immutable versioned artefacts from approved storage and rejects unapproved paths; independent deployment does not create a security sandbox.                               |

## Delivered capability stages

The platform was delivered in six capability stages; ADRs refer to these stages as Phase 1 to Phase 6.

| Stage | Delivered capability                                                                                                                                                                                                                                                                                               |
| ----- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 1     | Cross-domain composition: project registry, ownership tags, pilot services and widgets, versioned instrument-selection interop, seeded research workspace, shared composition records, access rules and host tests.                                                                                                |
| 2     | Movable ownership and reuse: domain-nested widget layout, one validated inventory, registry-backed generator without host edits, shared `@widget-kit/instrument` used by two consumers and shared package maintainer records.                                                                                      |
| 3     | Autonomous releases: host runtime profile, immutable release descriptors and assets, per-project non-production pointers, data-only catalogue snapshots, compatibility gating, audited disable control and unavailable placeholder.                                                                                |
| 4     | Composition authoring: workflow maintainer authority, versioned import and export, access-filtered catalogue search, environment publication records, publish-time validation, the `Compositions` UI and workspace-scoped private channels.                                                                        |
| 5     | Workflow expansion: workflow-only project owners, validated launch gates and pilot evidence, pilot measurements, workflow-owned app CODEOWNERS, only-used-widget loading and failed-remote isolation and retry.                                                                                                    |
| 6     | Pre-scaling mock services rehomed: `order-service` belongs to `order-execution` under `trading-execution` with the `order-blotter` widget and `Trading Execution` example app; `user-directory-service` belongs to `employee-directory` under `people-rewards` with documented employee and team lookup use cases. |

## Current boundaries and open items

- Production identity, hosting, storage, credentials, named release approvers and production project onboarding remain explicit launch decisions; production promotion is a placeholder and `configuration/launch-gates.json` has no approved production projects.
- The host renders per-user workspace placements; shared composition layouts are authored and published but not automatically applied to every user's live grid.
- Channel selection remains per app, with private routing scoped to a workspace and shared colour channels spanning workspaces and apps.
- Widget release management uses backend APIs and audit records without a dedicated release administration UI.
- `libs/instrument-service` and `libs/chat-service` remain shared mock services without `project:` or `domain:` ownership tags; assigning explicit ownership or splitting pilot-only fixtures into a domain service remains open.
- `order-execution` is a preview and development example project with no release descriptor; its production onboarding, release approvers and immutable release publication remain launch decisions.
- `trading-execution` has the `order-blotter` example widget but no production widgets beyond it; expanding the domain remains onboarding work.
- `user-directory-service` has project ownership and documented use cases but no widget consumer yet; add a people-rewards or workflow reviewer widget before treating it as exercised in the hosted UI.
- Shared package `consumerValidation` commands are recorded in the registry and run locally; CI runs the shared lint, build, tooling and registry checks rather than a per-package consumer matrix.
- The shared widget inventory still accepts flat `apps/widgets/<widget>` directories for external fixtures during transition; remove flat support when no consumer needs it.
- Host compatibility is gated locally against `configuration/host/runtime-profile.json`; production must mount candidate artefacts against live host builds and the deployed widget matrix.
- Composition authoring and publication use local mock backend state; production persistence, identity, named approvers and storage remain launch decisions.
- Optional enterprise-support domains (`records-document-management`, `internal-audit-assurance`, `facilities-workplace` and `technology-service-management`) remain out of scope until internal operations are confirmed in scope.
- Workflow-only projects are synthetic fixture owners with fixture maintainer and approver teams and no widget releases of their own; real ownership staffing and production approvers remain launch decisions.
- Pilot timing measurements are local observations with review budgets rather than production service-level objectives; deterministic request counts and remote failure isolation remain asserted by the release catalogue tests.

## Related documents

- [Repository structure and team boundaries](./repository-structure.md)
- [Domain, project and ownership model](./domain-ownership.md)
- [Domain and project onboarding](./domain-onboarding.md)
- [Widget release model](./widget-release-model.md)
- [Launch gates and pilot measurements](./launch-gates.md)
- [Deployment](./deployment.md)
- [Testing conventions](./testing.md)
- [Local backend](../tools/local-backend/docs/local-backend.md)
- [Module Federation host](../apps/showcase/docs/module-federation.md)
- [Composition authoring](../apps/showcase/docs/compositions.md)
- [ADR 0022](./adr/0022-project-registry-ownership-tags-and-codeowners.md)
- [ADR 0025](./adr/0025-domain-nested-widget-layout-and-stable-identity.md)
- [ADR 0026](./adr/0026-deployed-widget-catalogue-and-per-project-release-pointers.md)
- [ADR 0027](./adr/0027-release-compatibility-policy.md)
- [ADR 0029](./adr/0029-workflow-maintainer-composition-authoring-and-promotion.md)
- [ADR 0031](./adr/0031-workflow-expansion-launch-gates-and-pilot-measurements.md)
