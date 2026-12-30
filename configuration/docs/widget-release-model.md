# Widget Release Model

This document defines the widget release model for Showcase widgets and the project-level release streams.
Widget releases use immutable release descriptors, per-project environment pointers, deployed catalogue snapshots, host compatibility gating and an audited disable control.
Workflow maintainer composition authoring, versioned import and export, access-filtered catalogue search and environment publication records with publish-time interop validation let compositions be promoted without widget release rights.
Validated launch gates with pilot evidence, recorded pilot measurements and workflow-owned app CODEOWNERS govern workflow expansion; see [launch-gates.md](./launch-gates.md).
Configure live hosting, production storage, credentials and named production approvers before enabling production promotion.

## Release streams

| Stream                  | Owner and promotion unit                                                                                                                                 | What remains independent                                                                                               |
| ----------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| Host and shared runtime | Core promotes a host build with its compatible shared runtime profile and validates it against pinned project releases before advancing.                 | A host change does not rebuild every widget; teams release against the existing host.                                  |
| Widget remotes          | Domain projects build each affected remote once, publish immutable versioned assets, and promote a project release descriptor pinning tested versions.   | Separate widget asset paths and per-project environment pointers allow targeted promotion and rollback.                |
| Compositions            | Workflow maintainers author and promote versioned shared composition definitions through the backend API after catalogue, access and interop validation. | Composition changes need no host build or release rights over dependent widgets; per-user state stays out of releases. |
| Domain APIs             | Owning teams release services and data migrations through their own pipeline and keep compatibility with deployed widgets.                               | Rolling back a widget never rolls back shared data.                                                                    |

## Record contracts

Each record is validated through one shared boundary and covered by positive and negative contract tests.

- **Host runtime profile** lives in `configuration/host/runtime-profile.json` and declares `schemaVersion`, `hostContractVersion`, installed shared-runtime singleton versions and approved remote origins. Its `hostContractVersion` must match `WIDGET_HOST_CONTRACT_VERSION` in `@shared-state/shared-state`.
- **Project registry record** lives in `configuration/projects/<project-id>.json` and declares `schemaVersion`, `projectId`, `domainId`, maintainers, reviewers, supported environments, per-environment approvers, integration suites and support runbook.
- **Widget release entry** lives inside a release descriptor and carries stable `widgetType`, `container`, `projectId`, `version`, immutable `remoteEntry` URL, `sha256` digest, display metadata, `hostContractRange`, `requiredSingletons`, `stateSchemaVersion`, normalized `frame` defaults with boolean `hideHeader` and `transparentBackground` values, and versioned `publishes` and `subscribes` message names.
- **Project release descriptor** lives in `configuration/releases/<project-id>/<release-id>.json` as an immutable snapshot with `schemaVersion`, `projectId`, `releaseId`, `buildCommit`, passed `testEvidence` covering the project's registered integration suites, and all approved widget entries for that project.
- **Environment pointer** lives in `configuration/environments/<environment>/pointers.json` and the separate backend `releasePointers` record; one active `releaseId` per `(environment, projectId)` with a revision, recorded `previousReleaseId`, update metadata and optional reason.
- **Catalogue snapshot** is a backend `catalogues` record per environment with a `catalogueRevision` and entries resolved from active project releases, enriched with `domainId`, `widgetGroupId` and `widgetGroupName` from the widget inventory for host navigation, validated for global widget type and container uniqueness and filtered by session access rules when served.
- **Availability and audit controls** live in the backend `disabledWidgets` and `releaseAudit` records; core maintainer teams can disable or restore an active widget with a reason and expected catalogue revision, and every descriptor registration, promotion, rollback, disable and restore appends an audit entry.
- **Workflow definition** lives in `configuration/apps/<workflow-id>/composition.json` and `/api/compositions`; it carries `schemaVersion`, stable workflow, app, workspace and placement IDs, `ownerProjectId`, widget type references, layout and required versioned message links with publisher and subscriber verification.
- **Workflow export document** uses `kind: "composition-export"` with `exportVersion: 1`, `workflowId`, optional source revision, `exportedAt` and a portable definition; `GET /api/compositions/:workflowId/export` and `POST /api/compositions/import` round-trip it, and importing unchanged content is idempotent without bumping the definition revision.
- **Composition publication** lives in the backend `compositionPublications` record and `GET /api/environments/:environment/compositions`; it records the environment, workflow, app, owner project, `definitionRevision`, monotonically increasing `publicationRevision`, validated `catalogueRevision`, publisher, approved teams, timestamp and optional reason.
- **Launch gate record** lives in `configuration/launch-gates.json` and declares required gates, evidence suites and commands, passed or failed pilot evidence, and the explicit production onboarding approval list validated by `npx nx run projects:check`.
- **Pilot measurements record** lives in `configuration/measurements/pilot.json` and records cross-domain reuse, time to compose a workspace, release lead time, catalogue startup requests and rollback time with sources, commands and budgets validated by `npx nx run projects:check`.

## Compatibility and validation

- Validate publish-time composition references against the candidate environment catalogue snapshot and signed-in session: reject missing or disabled widgets as unavailable, hidden or locked app, workspace or widget references as restricted, and unknown widgets, invalid placements or unsupported required message links as invalid before recording a partial publication.
- Publish a `hostContractRange` and `requiredSingletons` ranges per widget release entry; the host runtime profile supplies the current host contract version and installed singleton versions.
- The release validation requires the host contract version to satisfy `hostContractRange`, every required singleton to be provided by the profile and satisfy its range, metadata to match the data-only widget inventory, and remote entries to use an approved origin and immutable versioned path.
- Do not use `loaded-first` sharing in `tools/module-federation/shared.ts` as proof of compatibility; it is a local preview convenience.
- Reject duplicate widget types or containers, unapproved origins, mismatched ownership, missing or failed integration-suite evidence and incompatible runtime requirements before activation.
- Keep discovery metadata and compiled remote registration tied to the same release descriptor so a valid card cannot resolve to a different build.
- Keep widget state migrations readable across a rollback window or document an explicit recovery procedure; `stateSchemaVersion` is recorded on every release entry.
- Major host contract changes are coordinated cutovers: update widget metadata and release fixture descriptors together, keep incompatible releases out of active pointers, and publish new release versions rather than rewriting immutable production descriptors.

## Promotion and rollback path

1. Build once and publish immutable assets under `dist/widgets-registry/widgets/<project>/<widget>/<version>/`, recording commit, digest, metadata, compatibility and test evidence. `tools/releases/publish-release.mjs` verifies digests, refuses to overwrite different content and writes new fixture descriptors when requested.
2. Promote the same artefacts through non-production environments (`preview` and `development` in fixtures) with per-environment pointers; keep production credentials and pointers separate as launch decisions.
3. Validate before activation: verify artefacts, require passed evidence for the registered integration suites including the combined research workflow smoke test, check host compatibility, then atomically advance only that project's environment pointer with an expected-revision check.
4. Discover without executing every remote from one core-managed catalogue through `GET /api/catalogues/:environment`; `GET /api/catalogues/:environment/search` exposes the same access-filtered snapshot to composition authors with availability and capability metadata, and the host loads code only for rendered widgets and pins a catalogue revision per shell session until reload.
5. Observe and roll back: restore only that project's previous pointer when the failed release is current; keep previous bundles available at their immutable paths; provide core with an audited disable and restore control and an unavailable placeholder that preserves placements and state.
6. Promote compositions without widget release rights: workflow maintainers save revision-checked definitions, import or export versioned documents and call `PUT /api/environments/:environment/compositions/:workflowId` with definition and publication revisions; failures return `400` with `details` and leave definitions and publications unchanged.

## Local backend endpoints

Endpoint paths, authorization rules, revision conflicts and response details live in [local-backend.md](../../tools/local-backend/docs/local-backend.md).
The release tooling and test commands live in [releases.md](../../tools/releases/docs/releases.md).
The deployed catalogue smoke suite lives in [test-suite-coverage.md](../../docs/test-suite-coverage.md#widget-release-coverage) and runs with `npm run test:release`.

## Related documents

- [Repository structure and team boundaries](../../docs/repository-structure.md)
- [Platform architecture](../../docs/platform-architecture.md)
- [Domain, project and ownership model](./domain-ownership.md)
- [Domain and project onboarding](./domain-onboarding.md)
- [Launch gates and pilot measurements](./launch-gates.md)
- [Deployment](../../docs/deployment.md)
- [Local backend](../../tools/local-backend/docs/local-backend.md)
- [Release validation tooling](../../tools/releases/docs/releases.md)
- [Module Federation host](../../apps/showcase/docs/module-federation.md)
- [Testing](../../docs/testing.md)
- [ADR 0008](../../docs/adr/0008-project-ownership-workflows-compositions-and-lifecycle.md)
- [ADR 0003](../../docs/adr/0003-widget-remotes-contract-and-interop.md)
- [ADR 0009](../../docs/adr/0009-deployments-releases-and-compatibility.md)
- [Composition authoring](../../apps/showcase/docs/compositions.md)
