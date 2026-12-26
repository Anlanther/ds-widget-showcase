# ADR 0032: Capability-Grouped Widget Layout

## Status

Accepted

Partially supersedes the domain-only widget path, flat migration support and project-only generator argument in [ADR 0025](./0025-domain-nested-widget-layout-and-stable-identity.md).
The stable widget identity, output path, registry ownership and host-decoupling decisions remain in effect.

## Date

2026-12-26

## Scope

- `widgets`
- `widget-plugin`
- `local-widget-host`
- `ports`
- `projects`
- `tooling`

## Context

The domain-nested layout works as an ownership boundary but does not scale as a browsing structure when a domain grows to dozens of widgets.
A single domain folder with 50 child widget folders makes source navigation, review and docs indexing difficult.
Domain remains the business responsibility boundary and must not be split merely because a team or widget count changes.
The existing inventory rejected deeper paths, the generator derived only a domain path, and flat paths remained accepted during migration.
Widget identity, Nx project names, containers, ports, placement IDs and build outputs must stay stable through path moves.

## Decision

### Capability group layer

- Place every widget remote at `apps/widgets/<domain>/<widget-group>/<widget>`.
- Keep the domain folder aligned with the widget's `domain:<id>` tag.
- Register controlled widget groups per domain in `configuration/domains/<domain>.json` with a stable ID, display name and description.
- Treat the group as a stable business capability grouping, not a team, project, UI category, release status or lifecycle status.
- Keep one grouping level under the domain and reject shallower or deeper layouts.
- Keep the owning project in `configuration/projects/<project-id>.json` and ownership tags rather than using a project folder as the browse axis.
- Split a domain only when the underlying business responsibility differs, not to avoid a large group.

### Validation, generator and local discovery

- Make the shared widget inventory require grouped paths, validate that the group is registered for the domain, and reject unregistered groups.
- Require `--group <widget-group>` alongside `--project <project-id>` in the widget generator and derive the grouped path.
- Create a default experimental lifecycle record in `configuration/widgets/<widget-type>.json` when generating a widget.
- Keep Nx names, containers, widget types, ports and build outputs stable through grouped path moves.
- Update local discovery and docs indexes to use grouped relative paths.

### Runtime capability grouping

- Expose `domainId`, `widgetGroupId` and display `widgetGroupName` to the Showcase host through the data-only deployed catalogue and the local gateway widget inventory instead of adding grouping fields to compiled `WidgetMetadata`.
- Group the end-user widget picker by capability group when that host discovery data is available and fall back to `metadata.category` for older snapshots, static manifests or missing group records.
- Keep the widget picker's existing search, category and tag filters alongside capability-group sections.
- Keep the compiled `WidgetMetadata` contract unchanged so existing remotes and releases continue to load without rebuilding.

## Alternatives considered

- **Keep all widgets directly under the domain and rely on search** - rejected because the source tree remains difficult to browse at 50+ widgets and the group taxonomy would exist only informally.
- **Group by owning project** - rejected because project ownership can transfer and is already recorded in the registry; teams are not the primary browse axis.
- **Group by lifecycle status** - rejected because status changes would move source paths and conflate governance with code layout.
- **Use the widget `category` field as a folder name** - rejected because category is mutable display metadata and not a stable capability taxonomy.
- **Allow arbitrary nested folders** - rejected because uncontrolled depth and naming rules make inventory and docs routing unpredictable.
- **Use one folder per widget group with a single widget** - rejected as the default; groups should be resolved by capability and may contain multiple widgets, even if initial seed domains have small groups.

## Consequences

### Positive

- Domains remain valid ownership boundaries while large widget inventories stay navigable.
- The folder structure has one stable, validated navigation layer without becoming the lifecycle system.
- Generator and inventory enforce the same layout, so new remotes cannot drift.
- Stable widget IDs and build outputs continue to survive source moves.
- The end-user widget picker stays navigable with the same capability groups as the source tree without changing the compiled widget metadata contract.

### Negative

- Every widget config and docs link gains one directory level, requiring relative path and docs index updates.
- Domain group records need maintenance when capabilities change.
- Flat and domain-only layouts are no longer accepted by the inventory.
- Catalogue snapshots and the local gateway inventory must carry capability grouping; static manifest previews without inventory data fall back to category grouping.

### Neutral

- Lifecycle decisions remain in `configuration/widgets/<widget-type>.json` and never move source code.
- Group IDs are a source navigation taxonomy and do not restrict placement or ownership.
- Capability grouping is delivery metadata for navigation, not part of the compiled `WidgetMetadata` contract.

## References

- [Widget manager skill](../../.agents/skills/widget-manager/SKILL.md)
- [Domain ownership](../../configuration/docs/domain-ownership.md)
- [Widget onboarding](../../configuration/docs/widget-onboarding.md)
- [Widget lifecycle](../../configuration/docs/widget-lifecycle.md)
- [ADR 0025](./0025-domain-nested-widget-layout-and-stable-identity.md)
