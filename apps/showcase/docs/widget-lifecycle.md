# Widget Lifecycle Console

The Lifecycle console is the admin-only Showcase tab at `/widget-lifecycle` for reviewing widget ownership, lifecycle intent, release availability, declared use and recorded usage.
It reads the authenticated `GET /api/widget-lifecycle` report through `WidgetLifecycleStore` and never mutates lifecycle records from the browser; non-admin shell navigation redirects to `/apps`.

## Navigation and state

- `WIDGET_LIFECYCLE_TAB_ID` adds the fixed Lifecycle tab beside Apps and Compositions for workspace admins only.
- [shell-route.service.ts](../src/app/shell/services/shell-route.service.ts) maps `/widget-lifecycle` through its fixed tab descriptor, and `isShellFixedTabId()` keeps it permanent and non-closable while `ShellNavigationStore` redirects non-admins to `/apps`.
- `WidgetLifecycleStore` is route-scoped and loads the report with `rxResource()` for the selected `development` or `preview` environment.
- `WidgetLifecyclePersistence` and `widget-lifecycle.parsers.ts` validate the response before the page uses it.
- Search, domain, capability group, status and attention filters are component-local signals owned by [widget-lifecycle-page.ts](../src/app/features/widget-lifecycle/widget-lifecycle-page.ts).
- The capability group filter offers the registered groups for the selected domain, resets its selection when the domain changes, and offers all registered groups across domains while no domain is selected.
- The page selects a widget from the filtered inventory and derives consolidation candidates from shared capability group, category, tags, message channels and workflow reach.
- Filter matching and option derivation live in [widget-lifecycle-filters.ts](../src/app/features/widget-lifecycle/models/widget-lifecycle-filters.ts), consolidation scoring lives in [widget-lifecycle-analysis.ts](../src/app/features/widget-lifecycle/models/widget-lifecycle-analysis.ts), and grouping, status, review, usage and readiness labels live in [widget-lifecycle-presenters.ts](../src/app/features/widget-lifecycle/models/widget-lifecycle-presenters.ts).

## Usage telemetry

`WidgetUsageService` posts `render` and `load-failure` events to `/api/widget-usage` from the host's `RemoteWidget` component.
Events contain only the widget type, environment and event name.
The service does not read widget content or message payloads, ignores telemetry failures and uses the active catalogue environment when available.

## Lifecycle and retirement views

The page composes [widget-lifecycle-metrics.ts](../src/app/features/widget-lifecycle/components/widget-lifecycle-metrics/widget-lifecycle-metrics.ts), [widget-lifecycle-toolbar.ts](../src/app/features/widget-lifecycle/components/widget-lifecycle-toolbar/widget-lifecycle-toolbar.ts), [widget-lifecycle-inventory.ts](../src/app/features/widget-lifecycle/components/widget-lifecycle-inventory/widget-lifecycle-inventory.ts) and [widget-lifecycle-detail.ts](../src/app/features/widget-lifecycle/components/widget-lifecycle-detail/widget-lifecycle-detail.ts).
The metrics summary maps the lifecycle summary onto the design system `ds-key-metrics` and `ds-key-metric` primitives.
The detail panel shows ownership, release availability, composition placements, saved user placements, usage counts and host-recorded usage recency through dedicated lifecycle, usage, adoption, ownership, retirement and consolidation card components.
Retirement blockers come from the backend report and avoid treating catalogue availability or composition declarations as active usage.
Consolidation candidates are advisory signals only; reviewed replacement, merge and removal decisions live in `configuration/widgets/<widget-type>.json`.
Lifecycle changes, retirement and deletion follow the manual checklist in [widget-lifecycle.md](../../../configuration/docs/widget-lifecycle.md).

See [widget-lifecycle.md](../../../configuration/docs/widget-lifecycle.md) for the configuration, lifecycle states, manual lifecycle change procedure and API contract.
