# ADR 0023: Versioned Interop Contracts and Capability Metadata

## Status

Accepted

## Date

2026-12-25

The deferral of workspace-level private channel routing is superseded by [ADR 0030: Workspace-Scoped Private Channel Routing](./0030-workspace-scoped-private-channel-routing.md); the versioned contract, capability metadata and privacy decisions stay in effect.

## Scope

- `interop`
- `widgets`
- `shared-state`
- `agent-guidance`

## Context

The interop catalog held only unversioned text messages `message.info`, `message.warning` and `message.alert`.
The research pilot needs a typed instrument-selection event that carries an identifier without exposing domain data.
Workflow authors must be able to see which widget placements can work together before saving or promoting a composition.
The existing private channel routing resolves `private:<appId>` and applies to every workspace in an app, which fits a pilot with one research workspace per app but does not isolate multiple independent research contexts inside one app.
Publishing holdings, ratings or entitlements would leak restricted data through the shared browser bus and is never allowed.

## Decision

### Versioned message contracts

- Add `InteropMessageType.ResearchInstrumentSelected` with wire value `research.instrument-selected.v1` to the exhaustive interop message catalog.
- Give it a dedicated `ResearchInstrumentSelectedPayload` with `{ scheme: "showcase-fixture", instrumentId: string }` and validate unknown payloads with `isResearchInstrumentSelectedPayload()` before consumers resolve them.
- Keep the payload to an identifier scheme and instrument identifier only; widgets never publish holdings, ratings, exposures or entitlements.
- Subscribers resolve the identifier through their own domain service and keep their view state isolated by placement.
- Add shared helpers `INTEROP_TEXT_MESSAGE_TYPES`, `isTextInteropMessageType()` and `interopMessageText()` so generic text-message widgets only send text payload types and can display every catalog message safely.
- Keep existing wire values stable; add versioned wire values for new message contracts.

### Capability metadata

- Extend `WidgetMetadata` with optional `publishes` and `subscribes` arrays containing versioned interop message wire values.
- Validate the optional arrays in `isWidgetMetadata()` and in the ownership inventory check against the interop message enum values.
- Declare capabilities in every widget remote metadata file so authorship tools and composition validation can check publishers and subscribers without importing remote code.

### Channel scope

- Continue using the existing private app channel for the pilot, with one research workspace per research app.
- Keep shared colour channels opt-in for workflows that intentionally span apps.
- Defer explicit workspace-level private routing until several independent research contexts must share one app.

## Consequences

### Positive

- New cross-widget contracts are explicitly named and versioned instead of overloading text messages.
- Payload validation and identifier-only rules reduce the chance of leaking restricted domain data.
- Composition validation can check required publisher and subscriber links from declarative metadata.
- Generic messaging widgets keep working when the catalog grows.

### Negative

- Adding a message type now updates enum, text-message type lists, payload map, catalog metadata, docs and widget capability metadata.
- Payload validation must be called by subscribers because TypeScript types do not protect runtime message boundaries.
- Workspace-level private routing is still missing for apps with multiple isolated research workspaces.

### Neutral

- `INTEROP_MESSAGE_TYPES` includes the new research message while `INTEROP_TEXT_MESSAGE_TYPES` keeps the generic Send Message selector to text payloads.
- The `message-logger` and `receive-message` demos display the new message through `interopMessageText()`.

## Rejected alternatives

- **Reuse `message.info` with a text summary** - rejected because it loses typed structure, versioning and validation.
- **Publish ratings or exposure data on the bus** - rejected because other widgets and personas could observe restricted data.
- **Put instrument-selection contracts in widget remotes** - rejected because cross-domain workflows need a core-governed shared contract.
- **Add workspace-level channel routing now** - rejected for the pilot because one research workspace per private app already proves isolation and keeps the channel model stable.
- **Encode capabilities only in composition records** - rejected because the widget maintainer owns `publishes` and `subscribes` metadata and authors need it before composing.

## References

- [Interop message catalog](../../libs/interop/docs/message-catalog.md)
- [Channels and messaging](../../libs/interop/docs/channels-and-messaging.md)
- [Widget metadata](../../libs/shared-state/docs/widget-metadata.md)
- [Domain, project and ownership model](../../configuration/docs/domain-ownership.md)
- [ADR 0015](./0015-interop-library-and-message-catalog.md)
- [ADR 0004](./0004-widget-remotes-and-shared-runtime.md)
