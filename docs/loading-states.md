# Loading States

Showcase renders loading in distinct stages owned by the host, the widget frame, and each widget's content.
This document maps those stages, records the canonical recipes, and lists the specialized loading presentations that deliberately differ from the shared full-body state.

## Stages

```mermaid
flowchart TD
    layout["Workspace grid and metadata loading (workspace-grid)"] --> slot["Placement loading (workspace-widget-slot)"]
    slot --> frame["Remote component loading (app-widget-frame)"]
    frame --> content["Widget content mounted"]
    content --> data["Widget data loading (ds-empty-state in the widget template)"]
    data --> ready["Widget content rendered"]
    frame --> failure["Remote failure or disabled catalogue entry"]
    data --> dataFailure["Widget data error with retry"]
```

| Stage                                | Owner                   | Implementation                                                              | Notes                                                                                |
| ------------------------------------ | ----------------------- | --------------------------------------------------------------------------- | ------------------------------------------------------------------------------------ |
| Workspace layout and metadata        | `workspace-grid`        | `ds-empty-state` with `fill`, `framed` and heading/description              | Shows only while the workspace has no widgets and the widget catalog is loading.     |
| Placement loading                    | `workspace-widget-slot` | `ds-empty-state` with `fill`, `loading` and description                     | Shown while `widgetCatalogLoading()` is true, before the remote frame exists.        |
| Remote component loading             | `app-widget-frame`      | Frame `loading` input renders `ds-empty-state` with `fill` and `loading`    | Owned by the host; widget remotes never render this stage.                           |
| Remote failure or unavailable widget | `app-widget-frame`      | Frame `error` input renders `ds-empty-state` with `fill` and optional retry | Disabled catalogue entries use the same error slot with the disabled reason.         |
| Widget data loading                  | Widget remote           | `ds-empty-state` inside `app-widget-content`                                | The widget owns its own `resource()` state and data-loading copy.                    |
| Widget data error or empty result    | Widget remote           | `ds-empty-state` inside `app-widget-content`                                | Can be shared through a widget-kit panel when the same flow serves multiple widgets. |

The host loading stages are documented with the frame and federation contracts in [widget-frame.md](../libs/widget-frame/docs/widget-frame.md) and [module-federation.md](../apps/showcase/docs/module-federation.md).

## Canonical full-body state

When a widget renders loading, error, or empty content in place of its body, use `ds-empty-state` inside `app-widget-content` with both `fill` and `framed`:

```html
<app-widget-content>
    @if (ordersResource.isLoading()) {
    <ds-empty-state
        [fill]="true"
        [framed]="true"
        [loading]="true"
        heading="Grid Demo"
        description="Loading mock orders..."
    />
    } @else if (errorMessage()) {
    <ds-empty-state
        [fill]="true"
        [framed]="true"
        icon="alert-triangle"
        tone="danger"
        [heading]="errorHeading"
        [description]="errorMessage() ?? ''"
    >
        <ds-button variant="secondary" size="sm" (clicked)="reload()"
            >Retry</ds-button
        >
    </ds-empty-state>
    } @else {
    <!-- widget content -->
    }
</app-widget-content>
```

- `fill` is required for the state to stretch to the full height and width of the content body; without it `ds-empty-state` sizes to its content and leaves an undersized dashed box. `app-widget-content` is a flex column, so `fill` maps to `flex: 1`.
- `framed` adds the dashed border and surface background that matches the widget body.
- Loading states use `[loading]="true"` so the spinner replaces the icon tile. The spinner exposes the accessible label from `loadingLabel` with `role="status"`.
- Give the state a heading that names the widget area and a description that states what is loading or why it failed.
- Error states keep an explicit retry action inside the projected action slot.
- `ds-empty-state` inputs and density behavior are documented in [design-system-components-containers.md](../libs/design-system/ui/docs/design-system-components-containers.md).

## Specialized loading presentations

Some component families intentionally do not use a full-body `ds-empty-state`:

- `WkChart` renders a `wkchart-loading` overlay with `ds-spinner` over the chart canvas while chart options load, so the chart container keeps its height and the loading state does not replace the canvas; see [charts.md](./charts.md).
- `ds-table` renders a single loading status row with `ds-spinner` and `loadingText` inside the table when `loading` is true, so headers stay visible; see [design-system-components-data.md](../libs/design-system/data/docs/design-system-components-data.md).
- `ds-button` and `ds-icon-button` render inline spinners and disable interaction through their `loading` input; see [design-system-components.md](../libs/design-system/ui/docs/design-system-components.md).
- Core Filter loads service-backed filter options per active filter with independent `resource()` instances, rendering a compact `ds-spinner` loading block or an inline error with Retry inside the filter until options resolve; see [core-filter.md](../apps/widgets/core/data-discovery/core-filter/docs/core-filter.md).

## Failure and retry rules

- The host checks `resource.error()` before reading `resource.value()` so failed remotes cannot throw during change detection; failed placements stay isolated and retry is handled by the frame.
- Widget remotes use `resource()` from `@angular/core` rather than `rxResource()` because Module Federation does not share the Angular `rxjs-interop` chunks; see [module-federation.md](../apps/showcase/docs/module-federation.md).
- Mock domain services resolve after a simulated 1 to 3 second delay, so widget data loading states are visible during normal local use.

## Storybook loading and error stories

Each widget story set covers the loading and error stages with the stories validated by `npm run storybook:docs:check`:

- `LoadingWorkspace`, `LoadingWindow`, and `LoadingPreview` set frame `loading: true` in the `workspace`, `window`, and `preview` variants for the host-owned remote component loading stage.
- `LoadingContent` uses a deterministic pending service or interop stub so the widget renders its own loading copy, such as a full-body `ds-empty-state` or per-filter option loading states in Core Filter; partial-loading stories such as Core Filter `LoadingPartialContent` show some filters loaded while others are still loading.
- `LoadingAction` is required where the widget has an in-flight action and uses a deferred service stub so the action control shows its loading state.
- `ErrorWorkspace` and `ErrorWindow` set frame `error` with `showRetry` and an Actions retry spy for the frame failure stage.
- `ContentError` uses a failing service override so the widget renders its full-body `ds-empty-state` error with Retry.
- `ActionError` is required where the widget has a failure path and exercises the action failure feedback.

Keep the static widget `docs/<widget>.md` and `storybook/docs/` inventory sections aligned with the stories and components; see [storybook.md](./storybook.md) for the story conventions and validation commands.
