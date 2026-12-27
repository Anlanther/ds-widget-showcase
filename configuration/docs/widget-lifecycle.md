# Widget Lifecycle

Widget lifecycle records are reviewed configuration in `configuration/widgets/<widget-type>.json`.
They cover every widget remote in the validated inventory and are checked with `npx nx run projects:check`.
The Lifecycle console at `/widget-lifecycle` joins those records with ownership, release availability, composition reach, saved placements and host-side usage.

## Lifecycle records

Each record declares `schemaVersion`, a stable `widgetType` and a `lifecycle` object.

- `active` widgets are supported and require `reviewBy`.
- `experimental` widgets are available for pilots and require `reviewBy`.
- `deprecated` widgets remain usable but require a `reviewBy` date and a `disposition`.
- `retired` widgets are end-of-life tombstones that keep their record while retained.

A disposition declares `kind` as `replace`, `merge` or `remove`.
`replace` and `merge` require a `targetWidgetType` that resolves to an active or experimental lifecycle record.
`remove` forbids a target.
An optional `targetDate` records the planned migration or removal date.

Lifecycle records apply across releases and are deliberately separate from compiled `WidgetMetadata`.
Changing a lifecycle decision, successor or review date must not require rebuilding or releasing the widget.
Operational catalogue disable and restore remain separate release controls, and release availability does not imply deprecation or retirement.

## Usage and adoption signals

The host records aggregate usage through `POST /api/widget-usage` when a remote renders or fails to load.
Usage is keyed by environment and widget type and stores render counts, unique signed-in user counts, load failures and last-used time.
No widget payloads, holdings, ratings, exposures or entitlements are recorded.
The local backend stores active user IDs internally for deduplication and returns counts only; a production analytics store applies the same aggregate contract without exposing user identity.

Saved placements come from per-user workspace widget state, and composition reach comes from shared composition definitions and their publications.
These signals answer different questions:

- A catalogue release shows what is available.
- A composition placement shows declared workflow demand.
- A saved placement shows user intent and retention pressure.
- A render is recorded host-side usage.
- A failure shows load reliability.

Do not treat a composition reference as active use or an available release as adoption.

## Lifecycle console

The Lifecycle console at `/widget-lifecycle` presents the report as a searchable inventory with domain, capability group, lifecycle status and attention filters, a portfolio summary, per-widget ownership, release, composition, saved-use and usage detail, retirement blockers and advisory consolidation signals.
These signals never replace a reviewed `replace`, `merge` or `remove` disposition.
Stable widget IDs are never reused.
See the [Lifecycle console](../../apps/showcase/docs/widget-lifecycle.md) for navigation, state and detail panel behavior.

## Lifecycle change procedure

Lifecycle changes are reviewed configuration and release changes.
There is no generator, CLI or browser action that mutates lifecycle state; the Lifecycle console stays read-only and advisory.
Apply each change in a focused pull request with the owning team and the affected release, composition and placement owners.

### Shared preconditions

1. As a workspace admin, open the Lifecycle tab at `/widget-lifecycle`, or read `GET /api/widget-lifecycle?environment=<environment>`, and record the widget's lifecycle status, release availability, composition placements, saved placements, recorded usage and retirement blockers for every environment.
2. Update `configuration/widgets/<widget-type>.json` with `lifecycle.status`, `since`, `reviewBy`, `notes` and any disposition.
   `reviewBy` is required unless the widget is retired.
   A `replace` or `merge` target must be an active or experimental widget type and must not be the widget itself.
3. Run `npx nx run projects:check` to validate the lifecycle record, disposition target and complete inventory coverage.
4. Never change the widget type, Nx project name, federation container, build output path or placement IDs during a lifecycle change.
   Never reuse a retired widget type, Nx project name or container for a new widget.

### Deprecate, replace or merge

1. Record the intent in the lifecycle record's disposition:
    - `replace` names the replacement widget in `targetWidgetType`.
    - `merge` names the surviving target widget in `targetWidgetType`.
    - `remove` has no target.
2. If the deprecation needs updated widget code or messages, publish and promote a release of the owning project through the normal release process in [widget-release-model.md](./widget-release-model.md); lifecycle status itself changes in reviewed configuration without rebuilding the widget.
3. Migrate composition definitions and publications that place the deprecated widget to the replacement or surviving widget, keeping stable placement IDs where the layout position stays the same, then run `npx nx run projects:check` and `npx nx run releases:check`.
4. Migrate saved user placements by adding the replacement or surviving widget in the affected workspaces and removing the deprecated widget, or by resetting local development state when verifying the migration; the Lifecycle console must show no remaining composition or saved-placement blockers before final retirement.
5. Confirm that persisted widget state for the deprecated widget has been migrated or accepted as disposable under the widget's `stateSchemaVersion` contract.
6. Wait for recorded active usage in the affected environments to fall away or expire under the retention decision and confirm the Lifecycle console shows zero blockers.
7. Set `lifecycle.status` to `retired` with the same disposition and run `npx nx run projects:check`.

### Retire as a tombstone

A `retired` widget is an end-of-life tombstone.
Its source remote, lifecycle record and references from retained release descriptors stay in place so releases, compositions and placement records remain traceable and validation stays meaningful.
Retirement blocks any new placement or release use.
The shared widget lifecycle validation requires complete one-to-one coverage between widget remotes and lifecycle records, so a remote and its lifecycle record are deleted together in the same reviewed change.

### Delete a widget remote

Deletion is a retention decision.
Delete a remote only after the widget is retired and every environment reports zero blockers.

1. Confirm the lifecycle record is `retired` and the Lifecycle console reports zero retirement blockers for every environment.
2. Confirm every environment has moved off any release that provides the widget, and confirm no published composition meaningfully places or links to it.
3. Remove remaining compatibility records that reference the widget:
    - remove the widget from `widgetTypes` in `configuration/apps/<workflow-id>/app.json` and remove its placements from `configuration/apps/<workflow-id>/composition.json` where the composition does not serve the workflow;
    - remove required links and message usages that only the deleted widget provided, and update `@interop/interop` catalogs and their docs when wire values disappear;
    - update `sharedPackages[].supportedConsumers` in `configuration/projects/<project-id>.json` when the deleted widget was a shared package consumer;
    - remove release descriptors under `configuration/releases/<project>/` only when the retention decision allows deleting those reviewed records; never overwrite an existing versioned asset path, and remove or archive registry assets separately under the retention decision.
4. Delete the widget remote directory `apps/widgets/<domain>/<widget-group>/<widget>` and `configuration/widgets/<widget-type>.json` in the same change.
5. Remove the widget's documentation index rows from `apps/widgets/<domain>/docs/index.md` and any group index, and update any documents that describe the deleted widget.
6. Remove any stale build output or development manifest entry with:

```sh
npx nx run local-widget-host:sync-manifest
npx nx run projects:sync-codeowners
npx nx run ports:check
```

7. Run the full validation set:

```sh
npx nx run projects:check
npx nx run releases:check
npm run check-ports
npm run docs:check
npm run test:tools
npx nx run showcase:build
```

`npx nx run releases:check` fails if any remaining release descriptor references the deleted widget type, so settle release retention before deletion completes.
Local development usage counters reset with the rest of the local backend state through `POST /api/dev/reset`; configure production usage retention at launch.

## Configuration and API

- `configuration/domains/<domain-id>.json` declares controlled capability groups for widget remotes.
- `configuration/widgets/<widget-type>.json` declares lifecycle status, review date and disposition.
- `GET /api/widget-lifecycle?environment=<environment>` returns the access-authenticated lifecycle report used by the console.
- `POST /api/widget-usage` records an authenticated host-side `render` or `load-failure` event for a known widget type.

The lifecycle report reads source configuration and backend state without executing widget remotes.
The local backend resets aggregate usage with the rest of its development state.

## Validation

```sh
npx nx run projects:check
npx nx run projects:test
npm run test:tools
npx nx run showcase:build
```

## Related documents

- [Domain, project and ownership model](./domain-ownership.md)
- [Widget onboarding checklist](./widget-onboarding.md)
- [Widget release model](./widget-release-model.md)
- [Platform architecture](../../docs/platform-architecture.md)
- [Lifecycle console](../../apps/showcase/docs/widget-lifecycle.md)
