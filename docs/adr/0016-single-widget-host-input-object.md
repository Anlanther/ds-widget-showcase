# ADR 0016: Single Widget Host Input Object

## Status

Accepted

## Date

2026-12-21

## Scope

- `widget`
- `showcase`
- `shared-state`
- `widget-plugin`

## Context

Every remote widget declared the shared host contract as separate signal inputs: `title`, `subtitle`, `icon`, `iconTone`, `badge`, `badgeVariant`, `tags`, `cols`, `rows`, `manageable`, `widgetId`, `workspaceId`, `appId`, and `onAction`.
`RemoteWidget` already built a `WidgetHostInputs` object and then spread it so `NgComponentOutlet` could set 14 individual inputs, while each widget repeated the same declarations and `widget-frame` bindings.
Adding a host contract field meant editing every widget remote and the generator templates, even when a widget did not consume the field.
The user requested passing the host values as one object instead of separate attributes and chose the input name `host` together with a shared identity helper.

## Decision

- Every remote widget declares one signal input, `readonly host = input.required<WidgetHostInputs>()`, and reads chrome, identity, and `onAction` from `host()`.
- `RemoteWidget` passes the existing flat `WidgetHostInputs` contract as the single `host` entry in `componentInputs` instead of spreading it into separate input names.
- Keep `WidgetHostInputs`, `WidgetChromeInputs`, `WidgetInstanceInputs`, and `WidgetAction` in `@shared-state/shared-state` with their existing flat shapes.
- Add `widgetHostIdentity(host)` in `libs/shared-state/src/lib/widget-host-identity.ts`, returning `computed()` `appId`, `workspaceId`, and `widgetId` signals for `SharedStateService.selectWidgetState()` and `injectInterop()`; the returned shape is structurally compatible with `InteropIdentity` so `shared-state` does not depend on `interop`.
- Keep `WidgetFrame`'s individual inputs because the frame also owns `loading`, `error`, `showRetry`, and retry state outside the host contract; widgets map `host()` fields onto the frame.
- Keep `onAction` required in `WidgetHostInputs`; standalone remote previews provide a full `host` object with explicit `iconTone`, `badgeVariant`, `manageable: false`, and a no-op `onAction`.
- Change `CoreGridStore.connectHost()` to accept the host signal and read identity and `onAction` from it instead of keeping a duplicate widget-local context shape.
- Update the widget generator templates and standalone preview shells to emit and bind the single `host` input.
- Supersede only the separate-input declaration rule in [ADR 0005](./0005-widget-contract-messaging-and-host-commands.md); the remaining widget contract, state, messaging, and host command decisions stay in effect.

## Alternatives considered

- **Keep 14 individual inputs on every widget** - rejected because every widget and generator template repeated the same declarations and contract changes required touching all remotes.
- **Name the input `context` instead of `host`** - rejected by the user decision to use `host` for the single host contract input.
- **Nest the object into `chrome` and `instance` inputs** - rejected because the flat `WidgetHostInputs` contract already exists and nesting would add migration churn without removing the single-object benefit.
- **Declare three identity `computed()` signals in each widget** - rejected because the same boilerplate would repeat in every widget; the shared `widgetHostIdentity()` helper keeps it consistent and type-safe.
- **Convert `WidgetFrame` to one object input too** - rejected because the frame owns loading, error, and retry inputs that are not part of the host contract, and changing the frame API is a separate concern.
- **Make `onAction` optional in the host object** - rejected because the host always supplies it and keeping it required avoids optional chaining and partial contracts; standalone previews pass a no-op handler.

## Consequences

### Positive

- Each remote widget declares one host input instead of 14, and template bindings read directly from `host()`.
- Adding a field to `WidgetHostInputs` does not require edits to every widget unless the widget consumes that field.
- Identity derivation for shared state and interop is defined once in `widgetHostIdentity()`.
- Generator output, standalone previews, and host component input wiring share the same single-object contract.

### Negative

- A host recomputation creates a new host object, so `host()` notifies on any field change; effects should read narrow derived signals instead of `host()` when they care about one field.
- Standalone preview shells must now supply the full contract object, including defaults previously provided by widget input defaults.
- Widget templates bind `host().field` repeatedly instead of short individual input signals.

### Neutral

- `WidgetHostInputs` remains flat and keeps its existing sub-interfaces for shared state and contract reuse.
- `WidgetFrame` keeps its individual inputs and sits behind a small mapping layer in each widget template.
- All six widget remotes, their standalone previews, and the generator templates migrate together in one change.

## References

- [widget-contract.md](../../libs/shared-state/docs/widget-contract.md)
- [ADR 0004: Widget Remotes and Shared Runtime](./0004-widget-remotes-and-shared-runtime.md)
- [ADR 0005: Widget Contract, Messaging, and Host Commands](./0005-widget-contract-messaging-and-host-commands.md)
- [ADR 0006: Shared Widget Libraries and Grid Toolkit](./0006-shared-widget-libraries-and-grid-toolkit.md)
- [ADR 0015: Interop Library and Message Catalog](./0015-interop-library-and-message-catalog.md)
- [widget-manager skill](../../.agents/skills/widget-manager/SKILL.md)
- [state-management skill](../../.agents/skills/state-management/SKILL.md)
- `libs/shared-state/src/lib/widget-contract.ts`
- `libs/shared-state/src/lib/widget-host-identity.ts`
- `apps/showcase/src/app/features/workbench/components/remote-widget/remote-widget.ts`
- `tools/widget-plugin/src/generators/widget-library/files/src/app/__widgetName__.ts.template`
