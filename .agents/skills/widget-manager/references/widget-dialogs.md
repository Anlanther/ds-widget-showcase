# Widget Dialogs

Use this when a widget opens another widget in a host-owned dialog or when a widget renders inside one.
Host dialog behavior, window frame rendering, validation, movement, close confirmation, sizing, and cleanup are owned by showcase; shared contracts live in `@interop/interop` and `@shared-state/shared-state`; see [ADR 0012](../../../../docs/adr/0012-widget-dialogs.md) and [widget-dialogs.md](../../../../apps/showcase/docs/widget-dialogs.md).

## Opening another widget

- Inject `HostCommandService` from `@interop/interop` and execute `HostCommandType.WidgetDialogOpen` with wire value `widget.openDialog`.
- Do not add a new `InteropMessageType` for dialog opening and do not import or render the peer widget component.
- Target the widget by its stable `WidgetMetadata.type`, for example `core-chart`, not by a placement ID or widget instance UUID.
- Pass an optional short `title`, an optional flat string `context` map of identifiers, an optional finite positive `size`, and optional boolean `movable` and `confirmClose` options. `movable` defaults to `true`; `confirmClose` defaults to `false`.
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
    movable: true,
    confirmClose: false,
});
if (!result.ok) {
    this.host().onAction({ type: "notify", message: result.reason });
}
```

## Receiving dialog context

- Read context only from the optional `host().dialog?.context` field in `WidgetHostInputs`.
- Treat context as read-only, validate or trim values before querying data, and fall back to normal full behavior when `dialog` is absent or identifiers do not match.
- Do not add widget-specific dialog fields to `libs/shared-state` or `libs/interop`; keep identifier interpretation in the target widget's models, constants, and state helpers.
- Widgets render content only in dialogs as in every other context; the host renders the window frame with title, move, maximize, and close controls, and keeps loading/error states inside that frame.
- The current host contract is `2.0.0`, so widget metadata declares `hostContractRange: "^2.0.0"`. Do not hand-edit existing release records to bypass compatibility checks.

## Dialog instances and actions

- Dialog targets render with a synthetic `dialog:<uuid>` widget instance ID that is never reused for a workspace placement.
- Dialog targets receive the content contract and emit only content actions such as `notify`; workspace frame actions are not available because the host renders the window frame variant.
- Dialog state is transient. Avoid relying on persisted widget state surviving close, and keep target widgets safe when their persisted slices are pruned after close.
- Target widgets remain on the active workspace channel, so `injectInterop()` publish and subscribe behavior works inside dialogs.

## Testing

- Root coverage for the host dialog flow lives in `tests/shell/widget-dialogs.spec.ts`; mobile bottom-sheet behavior lives in `tests/shell/mobile.spec.ts`.
- Add widget-local tests when a widget's own dialog context parsing or rendered context readout changes.
- Assert context consumption through the target widget's rendered output or `data-test` attributes, and keep normal no-context rendering covered.
