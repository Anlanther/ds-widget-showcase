# ADR 0008: Project Ownership, Compositions, Lifecycle, and Launch Gates

## Status

Accepted; the shared composition decisions are superseded by [ADR 0015](./0015-remove-shared-compositions.md).

## Scope

- `configuration`
- `workspace`
- `projects`
- `widgets`
- `compositions`
- `releases`
- `showcase`
- `local-backend`

## Context

Domains and projects are durable records for ownership, review, release rights, and support while keeping widgets composable across domains.
Workflow maintainers need shared composition definitions with revisions, versioned import and export, validation, and promotion records independent of widget release rights.
Owners need lifecycle intent, replacement and merge disposition, declared reach, and host usage signals.
Production onboarding needs a reviewed gate record and measured pilot evidence without inventing production decisions.

## Decision

### Project registry, ownership, and CODEOWNERS

- Store one versioned record per delivering project in `configuration/projects/<project-id>.json` with `schemaVersion`, `projectId`, `domainId`, maintainers, reviewers, supported environments, per-environment release approvers, e2e suites, optional shared package records, and a support runbook.
- Keep the domain taxonomy in `tools/projects/domains.mjs` and document it in `configuration/docs/domain-ownership.md`; use fixture team IDs locally and require explicit production approver lists where production must be named.
- Assign every widget remote exactly one `project:<id>` and one `domain:<id>` tag beside `scope:widgets` and `type:widget-remote`, tag domain-owned service libraries with the same pair, and reject missing or duplicate tags, unknown domains, and unregistered projects.
- Cover every `libs/widget-kit/<family>` package and shared package record with `projects:check`, including package name matching, duplicate package names or paths, supported consumers, compatibility windows, and consumer validation commands; generate CODEOWNERS for shared package paths from their maintainers.
- Generate `.github/CODEOWNERS` from the registry and tagged paths with `npx nx run projects:sync-codeowners` and validate it with `projects:check`, keeping a core default plus configuration, widget, and tagged library entries.
- Require the owning project's review for domain-only changes and core plus affected owners for host, contract, boundary, or deployment policy changes; keep approval granularity separate from CODEOWNERS listing.
- Keep the eight example remotes under `showcase-examples`, and prove cross-domain reuse with `@widget-kit/instrument` maintained by `issuer-research` with `portfolio-exposure` as a supported consumer.
- Seed reviewed app definitions under `configuration/apps/<workflow-id>/app.json` and keep reviewed app folders owned by their composition owner project's maintainers while core keeps `/configuration/apps/` as fallback.

### Shared composition records and authoring

- Store workflow definitions in the local backend as a separate shared `compositions` record seeded from `configuration/apps/<workflow-id>/composition.json`, with `schemaVersion`, `workflowId`, `appId`, `ownerProjectId`, per-workspace widget type references, stable placement IDs and grid layout, required versioned message links, `revision`, and `updatedAt`.
- Expose access-filtered reads and atomic `PUT /api/compositions/:workflowId` with `expectedRevision`, rejecting stale revisions with `409`, unauthorized writers with `403`, and invalid definitions with `400` without partial changes.
- Validate fixture and written definitions against the app catalog, project registry, and data-only widget metadata: reject unknown apps, workspaces, widget types, unregistered projects, duplicate placement IDs, layouts outside 12 columns, and incompatible publisher or subscriber capabilities.
- Derive workflow maintainer authority from the composition owner project's `maintainers` and `reviewers` teams, require maintainer access for both current and target owner projects on ownership transfer, and keep composition publication rights separate from widget release registration and environment pointer promotion.
- Expose `workflowMaintainerProjects` on the mock session and `GET /api/projects`, and replace `manageApps` as the composition authority.
- Export compositions as `{ kind: "composition-export", exportVersion: 1, workflowId, revision?, exportedAt, definition }` without local revision and updated fields, expose `GET /api/compositions/:workflowId/export`, and expose `POST /api/compositions/import` requiring `document`, `expectedRevision`, and optional `dryRun`.
- Compare canonical content independently of revision metadata so unchanged imports return `imported: false` without adding records, bump revisions only for changed definitions, and validate fixture seeds through the same versioned contract.
- Expose `GET /api/catalogues/:environment/search` over the active deployed catalogue with access filtering, `available` flags, disabled reasons, and text, `domainId`, `projectId`, `publishes`, `subscribes`, and `available` filters; treat domain and project as discovery filters only.
- Expose `PUT /api/environments/:environment/compositions/:workflowId` with `expectedRevision`, `expectedPublicationRevision`, optional `reason`, and optional `dryRun`; require workflow maintainer access and a supported environment; validate the entire composition against the candidate catalogue and session access and return all errors with `400` without mutating state.
- Record successful promotions in a separate `compositionPublications` record keyed by environment with `definitionRevision`, `publicationRevision`, validated `catalogueRevision`, publisher, approved teams, timestamp, and optional reason; seed and normalize deterministically and expose `GET /api/environments/:environment/compositions`.
- Add an admin-only `Compositions` showcase tab for catalogue search, placement and link editing, versioned import and export, draft saves, and environment publishing with responsive coverage; see [ADR 0011](./0011-admin-only-shell-tabs-and-role-group-display.md).
- Register workflow-only projects and fixtures for Batch 2 to Batch 5 workflows (for example `research-task-routing`, `client-reporting`, `operational-risk`, `regulatory-filings`, `finance-ledger`, `treasury-ops`, `people-rewards`, `data-catalog`, `analytics-workbench`) that reuse existing widget remotes, keep stable placements and required links, and need no new widget remotes or release descriptors; mature `workflow-automation` through a `case-management` app owned by `research-task-routing`.

### Widget lifecycle registry and console

- Store one reviewed record per widget in `configuration/widgets/<widget-type>.json` with a stable `widgetType` and `lifecycle` state of `experimental`, `active`, `deprecated`, or `retired`.
- Require `reviewBy` unless retired and require a `replace`, `merge`, or `remove` disposition for deprecated and retired widgets, with a target widget type for replace and merge that is not self, deprecated, or retired.
- Validate complete one-to-one coverage between lifecycle records and the widget inventory with `projects:check`, and keep lifecycle records separate from compiled `WidgetMetadata`, release descriptors, and catalogue disable controls.
- Record host-side `render` and `load-failure` usage through an authenticated `POST /api/widget-usage`, aggregated by environment and widget type with render counts, unique signed-in users, load failures, and last-used time, capturing no widget content or payload data.
- Keep composition references and saved placements as declared-use and retention signals rather than active usage.
- Add an admin-only read-only Showcase Lifecycle tab at `/widget-lifecycle` backed by `GET /api/widget-lifecycle?environment=...`, joining lifecycle records, inventory grouping, ownership, release availability, compositions, saved placements, and usage, with portfolio filters, retirement blockers derived from active releases, compositions, saved placements, and recorded users, and advisory consolidation candidates; see [ADR 0011](./0011-admin-only-shell-tabs-and-role-group-display.md).
- Keep lifecycle transitions, replacement, merge, retirement, and deletion as reviewed configuration and release changes with the documented manual procedure in `configuration/docs/widget-lifecycle.md`; retired widgets remain tombstones and widget types, Nx project names, and containers are never reused.

### Launch gates and pilot measurements

- Add `configuration/launch-gates.json` with `productionOnboarding.requiredGates`, declared `gates`, passed or failed `pilotEvidence`, and `productionOnboarding.approvedProjects`.
- Record the pilot gates `hosted-cross-domain-smoke` and `project-scoped-rollback` backed by `tests/release/release-catalogue.spec.ts` and `npm run test:release`, require passed evidence for every required gate, and validate evidence suites, registered projects, and release descriptors in `projects:check`.
- Reject any project declaring `production` in `supportedEnvironments` unless listed in `approvedProjects` with explicit production approvers, and keep `approvedProjects` empty until production launch decisions are made.
- Add `configuration/measurements/pilot.json` with `crossDomainReuse`, `timeToComposeWorkspace`, `releaseLeadTime`, `catalogueStartupRequests`, and `rollbackTime`, each with a source suite and command; recompute deterministic cross-domain counts during `projects:check` and reject stale counts.
- Validate timing and request metrics against positive budgets and existing evidence files, record local observations with `[pilot-measurement]` logging rather than asserting volatile timings in CI, and assert one catalogue request and only used widget remote entries in the release spec.
- Keep core ownership of host, shared contracts, dependency rules, generators, validation tooling, launch gates, and pilot measurements, while routine domain changes, widget releases, and workflow compositions stay with project teams.

## Alternatives considered

- **Use Nx tags alone or folder names for ownership** - rejected because tags cannot carry maintainers, approvers, environments, and support data, and moving widgets must not rename identity.
- **Make domain a permission or placement boundary** - rejected because access belongs to backend rules and workflows compose across domains.
- **Use one CODEOWNERS entry per domain or implicit production approval** - rejected because review follows projects and production rights must be explicit.
- **Keep compositions as per-user placements, store them in the app catalog, or accept last-write-wins** - rejected because workflows need shared, validated, revision-checked definitions.
- **Keep `manageApps` as composition authority or require widget release approvers** - rejected because workflow ownership differs from workspace admin and widget release rights.
- **Allow partial publication or partial workspace publication** - rejected because it hides broken required references.
- **Store lifecycle in `WidgetMetadata`, treat composition references or saved placements as usage, or use release disable as deprecation** - rejected because lifecycle is reviewed governance that spans releases and usage must be measured.
- **Add lifecycle mutation tooling or auto-delete from similarity** - rejected because retirement crosses releases, compositions, placements, and retention and requires explicit review.
- **Keep launch gates as a documentation checklist or enforce timing budgets in CI** - rejected because gates must be validated and timings vary locally.
- **Assign all reviewed app configuration to core** - rejected because workflow owners should review routine composition changes.

## Consequences

- Ownership, review, support, and release rights have one reviewed source, and widgets compose across domains without violating boundaries.
- Workflow maintainers can author, import, export, and promote validated compositions without widget deployment rights, and failed promotions return all errors without partial state.
- The shell exposes composition authoring and lifecycle review tabs only to workspace admins while workflow maintainer authorization remains API-level; see [ADR 0011](./0011-admin-only-shell-tabs-and-role-group-display.md).
- Lifecycle intent is reviewable and yields retirement blockers and advisory consolidation candidates, while active usage requires traffic through host telemetry.
- Production onboarding has a validated gate record, and deterministic cross-domain counts cannot drift from compositions.
- Adding a widget or workflow requires updating registry, manifest, and CODEOWNERS and running `projects:check`.

## References

- [ADR 0011](./0011-admin-only-shell-tabs-and-role-group-display.md)
- [domain-ownership.md](../../configuration/docs/domain-ownership.md)
- [domain-onboarding.md](../../configuration/docs/domain-onboarding.md)
- [widget-lifecycle.md](../../configuration/docs/widget-lifecycle.md)
- [launch-gates.md](../../configuration/docs/launch-gates.md)
- [widget-release-model.md](../../configuration/docs/widget-release-model.md)
- [ADR 0015](./0015-remove-shared-compositions.md)
- [platform-architecture.md](../platform-architecture.md)
- [validation.md](../../tools/projects/docs/validation.md)
- [local-backend.md](../../tools/local-backend/docs/local-backend.md)
- [domain-manager skill](../../.agents/skills/domain-manager/SKILL.md)
- `configuration/projects/`
- `configuration/apps/`
- `configuration/widgets/`
- `configuration/launch-gates.json`
- `configuration/measurements/pilot.json`
- `tools/projects/`
- `.github/CODEOWNERS`
