# Widget Dialogs

Use this when a widget opens another widget in a host-owned dialog or when a widget renders inside one.
Host dialog behavior, validation, sizing, and cleanup are owned by showcase; shared contracts live in `@interop/interop` and `@shared-state/shared-state`; see [ADR 0012](../../../../docs/adr/0012-widget-dialogs.md) and [widget-dialogs.md](../../../../apps/showcase/docs/widget-dialogs.md).

## Opening another widget

- Inject `HostCommandService` from `@interop/interop` and execute `HostCommandType.WidgetDialogOpen` with wire value `widget.openDialog`.
- Do not add a new `InteropMessageType` for dialog opening and do not import or render the peer widget component.
- Target the widget by its stable `WidgetMetadata.type`, for example `core-chart`, not by a placement ID or widget instance UUID.
- Pass an optional short `title`, an optional flat string `context` map of identifiers, and an optional finite positive `size`.
- Keep context to stable identifier strings and bounded lengths. Never pass secrets, large payloads, holdings, ratings, exposures, or entitlements.
- Check the returned `HostCommandResult`: when `ok` is false, surface `reason` through `host().onAction({ type: "notify", message: reason })` or an inline widget notice.
- Do not declare host command usage in `WidgetMetadata.publishes`; that metadata lists interop message wire values only.

```ts
const result = this.hostCommands.execute({
    type: HostCommandType.WidgetDialogOpen,
    widgetType: "core-chart",
    title: `Order ${order.reference}`,
    context: {
        orderId: order.id,
        reference: order.reference,
        instrumentId: order.instrumentId,
        symbol: order.instrumentSymbol,
    },
    size: { width: 760, height: 560 },
});
if (!result.ok) {
    this.host().onAction({ type: "notify", message: result.reason });
}
```

## Receiving dialog context

- Read context only from the optional `host().dialog?.context` field in `WidgetHostInputs`.
- Treat context as read-only, validate or trim values before querying data, and fall back to normal full behavior when `dialog` is absent or identifiers do not match.
- Do not add widget-specific dialog fields to `libs/shared-state` or `libs/interop`; keep identifier interpretation in the target widget's models, constants, and state helpers.
- Widgets that treat dialog context as optional can keep `hostContractRange: "^1.0.0"` because `dialog` is additive in host contract `1.1.0`.
- A widget that requires dialog context to function must declare `hostContractRange: "^1.1.0"` and may need a new immutable release descriptor; do not hand-edit existing release records.

## Dialog instances and actions

- Dialog targets render with a synthetic `dialog:<uuid>` widget instance ID that is never reused for a workspace placement.
- Dialog targets render non-manageable and non-collapsible. Ignore `edit`, `remove`, and `toggle-collapse` actions or render them inactive; `notify` actions surface as host snackbars.
- Dialog state is transient. Avoid relying on persisted widget state surviving close, and keep target widgets safe when their persisted slices are pruned after close.
- Target widgets remain on the active workspace channel, so `injectInterop()` publish and subscribe behavior works inside dialogs.

## Testing

- Root coverage for the host dialog flow lives in `tests/shell/widget-dialogs.spec.ts`; mobile bottom-sheet behavior lives in `tests/shell/mobile.spec.ts`.
- Add widget-local tests when a widget's own dialog context parsing or rendered context readout changes.
- Assert context consumption through the target widget's rendered output or `data-test` attributes, and keep normal no-context rendering covered.
