# Widget Selection

Use this reference to reuse existing widgets, choose between extending and creating widgets, or specify a new widget.

## Inventory sources

Inspect only the relevant parts of the live repository:

- `apps/widgets/<domain>/<widget-group>/<widget>/src/app/constants/*.metadata.ts` for `WidgetMetadata`
- `configuration/domains/<domain>.json` for controlled widget groups
- `configuration/widgets/<widget-type>.json` for lifecycle status and dispositions
- `configuration/projects/<project-id>.json` for owning projects and shared package records
- `libs/interop/docs/message-catalog.md` and `libs/interop/src/lib/messages/` for known message types
- `apps/widgets/docs/serving-widgets.md` for the current widget inventory and ports
- `libs/<domain>-service` packages for available data services

Read `widget-manager/references/widget-specifics.md` when starting work on an existing widget.

## Selection rubric

Apply this order:

1. Match purpose and capability group before visual appearance.
2. Match metadata `publishes` and `subscribes` to required event contracts.
3. Match data and service dependencies.
4. Confirm behavior under `readOnly`, locked and hidden access states.
5. Confirm `defaultCols` and `defaultRows` fit the planned layout band.
6. Confirm lifecycle status, release availability and catalog presence.

## Generic demo caution

Do not treat a generic grid, chart, filter, chat or document demo as a domain widget automatically.
Core demo widgets carry their own demo data, messages and behavior.
Use them as patterns or toolkits, or propose a domain widget when the contract does not match.

## Outcomes

Choose one:

- **Reuse**: place the existing widget type in the app seed and document its event and data dependencies.
- **Extend**: change an existing widget through `widget-manager` when the purpose and contract remain compatible.
- **Replace or retire**: follow `references/cleanup-and-retirement.md` and `configuration/docs/widget-lifecycle.md`.
- **Create**: specify a new widget only when an existing widget cannot satisfy the purpose or contract, and confirm with the user before generating it.

## New widget specification

Record for each new widget:

- widget type, name and purpose
- owning project, domain and capability group
- metadata: description, category, tags, icon, iconTone
- `defaultCols` and `defaultRows`
- `publishes` and `subscribes`
- `hostContractRange`, `requiredSingletons` and `stateSchemaVersion`
- frame defaults: `hideHeader` and `transparentBackground`
- data service dependencies
- shared component dependencies
- access behavior for readOnly and locked states
- Storybook story and widget-local test expectations

Use stable widget type IDs and do not reuse retired identities.
Delegate generation and implementation to `widget-manager`.
