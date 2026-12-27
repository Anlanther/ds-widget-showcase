# Widget Lifecycle Console

The Lifecycle console is the Showcase tab at `/widget-lifecycle` for reviewing widget ownership, lifecycle intent, release availability, declared use and recorded usage.
It reads the authenticated `GET /api/widget-lifecycle` report through `WidgetLifecycleStore` and never mutates lifecycle records from the browser.

## Navigation and state

- `WIDGET_LIFECYCLE_TAB_ID` adds the fixed Lifecycle tab beside Apps, My Apps and Compositions.
- `shell-routes.ts` maps `/widget-lifecycle` to the tab and route reconciliation treats it as a permanent tab.
- `WidgetLifecycleStore` is route-scoped and loads the report with `rxResource()` for the selected `development` or `preview` environment.
- `WidgetLifecyclePersistence` and `widget-lifecycle.parsers.ts` validate the response before the page uses it.
- Search, domain, capability group, status and attention filters are component-local signals.
- The capability group filter offers the registered groups for the selected domain, resets its selection when the domain changes, and offers all registered groups across domains while no domain is selected.
- The page selects a widget from the filtered inventory and derives consolidation candidates from shared capability group, category, tags, message channels and workflow reach.

## Usage telemetry

`WidgetUsageService` posts `render` and `load-failure` events to `/api/widget-usage` from the host's `RemoteWidget` component.
Events contain only the widget type, environment and event name.
The service does not read widget content or message payloads, ignores telemetry failures and uses the active catalogue environment when available.

## Lifecycle and retirement views

The detail panel shows ownership, release availability, composition placements, saved user placements, usage counts and host-recorded usage recency.
Retirement blockers come from the backend report and avoid treating catalogue availability or composition declarations as active usage.
Consolidation candidates are advisory signals only; reviewed replacement, merge and removal decisions live in `configuration/widgets/<widget-type>.json`.
Lifecycle changes, retirement and deletion follow the manual checklist in [widget-lifecycle.md](../../../configuration/docs/widget-lifecycle.md).

See [widget-lifecycle.md](../../../configuration/docs/widget-lifecycle.md) for the configuration, lifecycle states, manual lifecycle change procedure and API contract.
