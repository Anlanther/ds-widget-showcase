# ADR 0033: Widget Lifecycle Registry and Usage Console

## Status

Accepted

## Date

2026-12-26

## Scope

- `widgets`
- `showcase`
- `local-backend`
- `configuration`
- `projects`
- `tooling`

## Context

Owners need to see which widgets are available, used, retained or safe to replace, merge or retire.
The repository already has widget metadata for display and compatibility, project ownership records, release descriptors, environment pointers, catalogue snapshots, composition definitions and per-user saved placements.
Those records answer ownership, availability and declared use, but they do not record lifecycle intent, replacement or merge decisions, review dates, actual host-side usage or load failures.
Lifecycle state is a reviewed governance decision that spans releases, while widget metadata is compiled per build and must not require rebuilding a retired widget to change its status.

## Decision

### Reviewed lifecycle registry

- Store one reviewed record per widget in `configuration/widgets/<widget-type>.json` with a stable `widgetType` and a `lifecycle` object.
- Support `experimental`, `active`, `deprecated` and `retired` states.
- Require `reviewBy` unless a widget is retired.
- Require a disposition for deprecated and retired widgets: `replace`, `merge` or `remove`.
- Require a target widget type for replace and merge, reject self-targets and reject targets that are deprecated or retired.
- Validate complete one-to-one coverage between lifecycle records and the widget inventory with `npx nx run projects:check`.
- Keep lifecycle records separate from compiled `WidgetMetadata`, release descriptors and operational catalogue disable controls.

### Host usage and adoption signals

- Record host-side `render` and `load-failure` usage through an authenticated `POST /api/widget-usage` endpoint.
- Aggregate by environment and widget type with render counts, unique signed-in user counts, load failures and last-used time.
- Record no widget content, message payloads, holdings, ratings, exposures or entitlements.
- Keep composition references and saved per-user placements as separate declared-use and retention signals rather than treating either as active usage.

### Lifecycle console

- Add a Showcase Lifecycle tab at `/widget-lifecycle` backed by `GET /api/widget-lifecycle?environment=<environment>`.
- Join lifecycle records, inventory grouping, project ownership, release availability, compositions, saved placements and usage into one read-only report.
- Show portfolio filters for domain, capability group, lifecycle status and attention signals.
- Derive retirement blockers from active releases, composition placements, saved placements and recorded active users.
- Derive advisory consolidation candidates from shared capability groups, categories, tags, message channels and workflows.
- Keep lifecycle changes in reviewed configuration rather than adding browser mutation controls in this version.

### Lifecycle change process

- Keep lifecycle transitions, replacement, merge, retirement and deletion as reviewed source and release changes rather than adding a lifecycle mutation generator or CLI in this version.
- Document the exact manual preconditions, configuration updates, release and composition cleanup, deletion steps, commands and validations in [Widget lifecycle](../../configuration/docs/widget-lifecycle.md).
- Retired widgets remain tombstones with source and lifecycle records while historical releases need them, and widget types, Nx project names and containers are never reused.

## Alternatives considered

- **Add lifecycle fields to compiled `WidgetMetadata`** - rejected because lifecycle changes span releases and should not require rebuilding a deprecated widget.
- **Use release disable as deprecation** - rejected because disable is an operational environment control and does not record replacement, merge or retirement intent.
- **Treat composition references as usage** - rejected because a declared placement can never be opened and does not show user adoption.
- **Treat saved placements as active usage** - rejected because saved widgets show intent and retention pressure, not recent activity.
- **Auto-delete or auto-merge from similarity scores** - rejected because tag, channel and workflow similarity are advisory and require owner review, migration and retention checks.
- **Store lifecycle records only in the backend** - rejected because lifecycle intent must be reviewed in source with ownership and release configuration.
- **Generate lifecycle mutations with a CLI or generator** - rejected in this version because retiring, merging or deleting a widget crosses reviewed lifecycle records, immutable release descriptors, published compositions, per-user placements and retention obligations; the manual checklist keeps each review explicit without introducing a privileged mutation path.

## Consequences

### Positive

- Owners get one view of ownership, availability, declared reach, retention and actual host-side use.
- Deprecation and replacement decisions are explicit, reviewable and stable across releases.
- Delete and retirement decisions can show concrete blockers instead of relying on a single usage score.
- Aggregate usage avoids capturing widget content or payloads.

### Negative

- Active usage requires traffic through the Showcase host telemetry endpoint.
- The local backend keeps active user IDs internally for deduplication until a production aggregate store is chosen.
- Consolidation similarity is heuristic and can produce false positives.
- Lifecycle transitions still require reviewed configuration and release actions rather than a one-click console action.

### Neutral

- The console is read-only for lifecycle decisions in the current implementation.
- Lifecycle changes use the documented manual procedure; no lifecycle mutation tooling is provided.
- Production analytics storage, privacy retention and named lifecycle approvers remain follow-up launch decisions.
- Browser mutation controls, lifecycle automation and production usage retention storage remain intentionally out of scope for this version.

## References

- [Widget lifecycle](../../configuration/docs/widget-lifecycle.md)
- [Showcase lifecycle console](../../apps/showcase/docs/widget-lifecycle.md)
- [Widget release model](../../configuration/docs/widget-release-model.md)
- [Local backend](../../tools/local-backend/docs/local-backend.md)
- [ADR 0025](./0025-domain-nested-widget-layout-and-stable-identity.md)
- [ADR 0026](./0026-deployed-widget-catalogue-and-per-project-release-pointers.md)
- [ADR 0032](./0032-capability-grouped-widget-layout.md)
