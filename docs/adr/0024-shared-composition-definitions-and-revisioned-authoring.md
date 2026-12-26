# ADR 0024: Shared Composition Definitions and Revisioned Authoring

## Status

Accepted

## Date

2026-12-25

The Phase 4 workflow maintainer roles, versioned import and export, catalogue search, publication records and authoring UI extend this record in [ADR 0029: Workflow Maintainer Composition Authoring and Promotion](./0029-workflow-maintainer-composition-authoring-and-promotion.md); the shared record model, revision checks and fixture reset decisions stay in effect.

## Scope

- `backend`
- `showcase`
- `configuration`
- `state`
- `widgets`

## Context

The shared app and workspace catalog stores workspace `widgetTypes` and metadata, while widget placement layouts live in each user's `workspaceWidgets`.
Cross-domain workflows need a shared definition that records stable app, workspace and placement IDs, layout and declarative interop requirements without depending on source imports.
Publishing an invalid composition, such as one referencing a missing widget or an incompatible publisher and subscriber link, should fail before the workflow is promoted.
The local backend serialises state writes atomically but has no compare-and-set revision check for shared definitions.
Existing per-user widget placement state and widgets already rely on stable app, workspace and placement identity, so the new shared records must not disturb them.
The local pilot needs revisioned backend records and validation without waiting for full authoring UI or production persistence.

## Decision

### Shared composition records

- Store workflow definitions in the local backend as a separate shared `compositions` record, seeded from reviewed fixtures under `configuration/apps/<workflow-id>/composition.json`.
- Keep each definition versioned with `schemaVersion`, `workflowId`, `appId`, `ownerProjectId`, per-workspace widget type references, stable placement IDs and grid layout, and required message links.
- Each required link identifies a versioned wire message, one publisher widget type and one or more subscriber widget types.
- Store a monotonically increasing `revision` and `updatedAt` with each definition, never mixing it into per-user preferences or widget state.
- Keep per-user widget placements and layout in `/api/me/workspace-widgets`; shared definitions do not copy live user state.

### Validation and authoring API

- Seed `configuration/apps/research-workspace/composition.json` with the pilot placements and the `research.instrument-selected.v1` link between `security-search`, `credit-ratings` and `portfolio-exposure`.
- Expose access-filtered `GET /api/compositions` and `GET /api/compositions/:workflowId`, omitting definitions for hidden apps and hidden workspaces.
- Expose `PUT /api/compositions/:workflowId` requiring the `manageApps` capability for local proof, with `expectedRevision` and an atomic definition write.
- Reject stale revisions with HTTP `409`, unauthorised writers with `403`, and invalid definitions with `400` without partial changes.
- Validate both fixture definitions and write payloads against the current app catalog, the declared project registry and the data-only widget metadata catalogue: reject unknown apps, workspaces, widget types, unregistered owning projects, duplicate placement IDs, layouts outside 12 columns and incompatible publisher or subscriber capabilities.
- Regenerate fixture records deterministically from `configuration/apps` and `configuration/projects` on `POST /api/dev/reset` and state normalization.

### Scope of the pilot

- Keep the host's current per-user placement creation from workspace `widgetTypes`; composition records become the promoted shared source for later authoring UI in Phase 4.
- Keep the generated manifest and `./Metadata` remote discovery for local development; deployed catalogue discovery from Phase 3 uses data-only metadata from active project release descriptors instead.
- Keep shared composition definitions separate from release descriptors, environment pointers and catalogue snapshots; compositions reference stable widget types and versioned message links, not a particular widget release.
- Use fixture definitions and local state only; production persistence, identity and transactional storage remain launch-time work.

## Consequences

### Positive

- Workflows are described by stable IDs and versioned interop links instead of source imports.
- Incompatible or unknown placements and links fail before a composition is accepted.
- Revision checks prevent lost updates when multiple maintainers author the same workflow.
- Seed fixtures are reviewed configuration and reset deterministically between tests.

### Negative

- The local backend now promotes a registry and widget metadata check during composition writes, so malformed widget metadata can fail a write.
- Two placement sources coexist until the host consumes shared composition layouts.
- The `manageApps` capability stands in for dedicated workflow-authoring roles until Phase 4.

### Neutral

- Shared composition records live in the backend state file alongside sessions, catalog and per-user state, but as a separate top-level record.
- The access-filtered read endpoint mirrors the catalog visibility rules.

## Rejected alternatives

- **Keep compositions only as per-user placements** - rejected because workflows need a shared definition that maintainers can validate and promote.
- **Store composition layout inside the shared app catalog** - rejected because app catalog records own navigation, not versioned placement and interop contracts.
- **Store compositions in a CMS** - rejected because composition validation, revisions and access filtering belong to the platform API.
- **Use source imports to wire workflows** - rejected because remotes must stay independently deployed and workflows reference stable widget IDs.
- **Accept last-write-wins updates** - rejected because concurrent maintainers need stale-revision rejection before concurrent production use.

## References

- [Local backend](../../tools/local-backend/docs/local-backend.md)
- [Domain, project and ownership model](../../configuration/docs/domain-ownership.md)
- [Workspace widgets](../../apps/showcase/docs/workspace-widgets.md)
- [State management](../../apps/showcase/docs/state-management.md)
- [ADR 0019](./0019-admin-managed-app-and-workspace-catalog.md)
- [ADR 0023](./0023-versioned-interop-contracts-and-capability-metadata.md)
