# ADR 0024: Widget Frame Header Slot

## Status

Accepted

## Date

2027-01-02

## Scope

- `widget`
- `showcase`
- `shared-state`
- `documentation`

## Context

`app-widget-frame` is host-owned chrome and widget remotes render content only.
Widgets that need persistent controls near the frame title previously had to render their own content header inside `app-widget-content` or duplicate frame chrome.
Covering a widget's controls in the host frame header keeps them adjacent to the title, badge, size readout, and frame actions, and removes the extra content header strip when space is tight.
The frame is rendered by showcase and by the standalone preview shell and Storybook host, while widget controls are declared by remotes loaded through Module Federation, so a static input-only contract cannot carry arbitrary widget templates.
`hideHeader` placements remove host chrome but must not remove essential widget controls such as layout toggles or filter management.

## Decision

- Add `WidgetHeaderSlotService`, `WidgetHeaderSlotKey`, and `widgetHeaderSlotKey()` to `@widget-frame/widget-frame` as a shared singleton service that stores widget-provided `TemplateRef` slots keyed by app, workspace, and widget placement identity.
- Add an optional `headerTemplate` input to `WidgetFrame` that renders the template inside the frame header under the title row with `data-test="wframe-widget-header"`, and hides it while the frame is collapsed.
- Render the same template in a token-styled headerless strip above frame content when `hideHeader` hides the frame header, so `hideHeader` removes host chrome without dropping widget controls.
- Register header templates from widget components with their `host` identity through the shared service and clean up registrations when the component or identity changes.
- Resolve the template in the showcase `RemoteWidget`, the Storybook `WidgetStoryHost`, and `WidgetPreviewShell` through a new optional `headerSlotKey` input, so workspace, dialog window, preview, and Storybook renders all receive widget header controls while widgets stay content-only.
- Bump `WIDGET_HOST_CONTRACT_VERSION` and `configuration/host/runtime-profile.json` to `2.2.0`, and declare `hostContractRange: "^2.2.0"` on `core-filter`, which consumes the slot; existing `^2.1.0` widgets remain compatible.
- Migrate `core-filter` header controls from the content header slot to the frame header slot; keep `[widgetContentHeader]` in `WidgetContent` as an additive content-local header option for widgets that prefer it.
- Keep snapshot, add-filter, clear-all, and layout controls in `core-filter` accessible in workspace, window, preview, collapsed, and headerless states.

## Alternatives considered

- **Keep widget controls only in a content header inside `app-widget-content`** - rejected as the only mechanism because it leaves a second chrome strip under the host frame header and does not satisfy widget header placement.
- **Add declarative header action descriptors to `WidgetHostInputs`** - rejected because core-filter header controls include selects, accessibility labels, dialogs, and signal-bound state that a descriptor model would have to reimplement.
- **Render widget-provided content through cross-remote content projection** - rejected because the host loads remotes dynamically through Module Federation and cannot statically project remote template content into the frame header.
- **Hide widget actions when `hideHeader` is true** - rejected because it would remove essential controls such as the filter layout toggle and add-filter select.
- **Let remotes render their own frame chrome** - rejected because the host owns workspace, window, and preview frame variants and frame actions.

## Consequences

- Widget remotes stay content-only while still contributing header controls through a typed shared service.
- `@widget-frame/widget-frame` must remain a shared singleton across the host and remotes, which `createSharedConfig()` already enforces.
- Header templates render in the widget's own injection and signal context, so existing store bindings, dialogs, and tests keep working.
- Frame header height grows when a widget supplies header controls, and the controls wrap at narrow frame widths; `hideHeader` renders them as a compact strip above content.
- `core-filter` requires host contract `^2.2.0`; older hosts do not provide the header slot wiring or headerless strip, so release compatibility validation rejects them.
- Future widgets can opt into header controls without adding host inputs or changing their content contract.

## References

- [ADR 0003](./0003-widget-remotes-contract-and-interop.md)
- [ADR 0004](./0004-shared-widget-libraries-and-toolkits.md)
- [ADR 0025](./0025-shared-saved-views-and-responsive-layout-primitives.md)
- [widget-frame.md](../../libs/widget-frame/docs/widget-frame.md)
- [core-filter.md](../../apps/widgets/core/data-discovery/core-filter/docs/core-filter.md)
- `libs/widget-frame/src/lib/widget-frame/widget-header-slot.ts`
- `apps/showcase/src/app/features/workbench/components/remote-widget/remote-widget.ts`
- `apps/widgets/core/data-discovery/core-filter/src/app/core-filter.ts`
