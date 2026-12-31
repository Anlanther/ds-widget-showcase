# ADR 0015: Remove Shared Compositions and Composition Authoring

## Status

Accepted

## Date

2026-12-31

## Scope

- `configuration`
- `workspace`
- `projects`
- `compositions`
- `releases`
- `showcase`
- `local-backend`
- `tests`

## Context

The shared composition feature added versioned workflow definitions, an admin authoring page, import and export documents, environment publication records, workflow maintainer authority, composition fixture validation, pilot metrics and lifecycle composition references.
The feature proved difficult to operate because fixture edits required a backend reset, the import and export envelope differed from the portable definition contract, and composition records formed a second source of app workspace layout beside the app catalog and per-user workspace placements.

Live app rendering does not consume composition records.
Apps load workspaces and widget types from `configuration/apps/<slug>/app.json`, and users manage workspace placements through per-user `workspace-widgets` state.
The remaining shared workflow authoring capability is no longer required.

## Decision

- Remove the Showcase Compositions tab, authoring feature, route provider, page objects and composition tests.
- Remove the local backend composition routes, records, publications, catalogue search endpoint and seed state.
- Remove `/api/projects`, session `workflowMaintainerProjects` and `AccessService.canAuthorComposition`.
- Remove composition projects tooling, fixture validation, versioned export helpers, launch evidence composition references, pilot composition metrics and lifecycle composition reach.
- Keep app seeds in `configuration/apps/<slug>/app.json` with `ownerProjectId`, and move app owner validation and CODEOWNERS app folder collection into the ownership checks.
- Keep `GET /api/catalogues/:environment` and release catalogue snapshots for host widget loading; remove only the composition authoring search endpoint.
- Ignore and drop legacy `compositions` and `compositionPublications` records during backend state normalization.
- Keep widget `publishes` and `subscribes` metadata for interop validation and documentation even though composition authoring no longer derives shared links.
- Keep release registration, promotion, rollback, disabling and catalogue snapshot rules.
- Keep workflow-shaped project records as retained ownership fixtures with empty composition suites unless a later cleanup removes them.
- Replace `research-workspace` integration evidence with the existing interop suite in project records and release fixtures.
- Record the removal in project documentation and remove the composition page and local-backend directory docs.

## Alternatives considered

- **Keep the feature and only improve refresh behavior** - rejected because the user no longer needs shared composition authoring and the feature adds substantial cross-cutting maintenance cost.
- **Remove only the Showcase page and leave backend composition APIs** - rejected because dead APIs, state records, fixtures and tests would remain and continue to require documentation and validation.
- **Replace compositions with live fixture reload** - rejected because persisted backend state and explicit reset behavior are intentional for local fixtures, and the shared authoring capability itself is no longer needed.
- **Delete workflow-only project records automatically** - deferred because project records, domains, launch gates and CODEOWNERS are reviewable ownership records and require an explicit ownership decision.
- **Keep pilot composition metrics with empty denominators** - rejected because metrics must remain meaningful and cannot be recomputed without composition fixtures.

## Consequences

- App loading, workspace placement, release management and per-user state continue without composition records.
- The admin shell exposes Apps, Access and Lifecycle tabs only.
- Existing composition JSON exports and stored composition records are no longer readable by the backend.
- Lifecycle retirement blockers now come from active releases, saved placements and recorded usage instead of composition placements.
- Launch evidence validates `workflowId` against `configuration/apps/<slug>/app.json`.
- Pilot measurements no longer include `crossDomainReuse` or `timeToComposeWorkspace`.
- Project and release fixtures that used the removed composition test suite now use the interop integration suite.
- Documentation, indexes and skills must no longer reference composition pages, endpoints, fixtures or maintainer authority.

## References

- [ADR 0008](./0008-project-ownership-workflows-compositions-and-lifecycle.md)
- [ADR 0011](./0011-admin-only-shell-tabs-and-role-group-display.md)
- [widget-release-model.md](../../configuration/docs/widget-release-model.md)
- [launch-gates.md](../../configuration/docs/launch-gates.md)
- [local-backend.md](../../tools/local-backend/docs/local-backend.md)
- [apps-directory.md](../../apps/showcase/docs/apps-directory.md)
- `configuration/apps/`
- `configuration/projects/`
- `configuration/releases/`
