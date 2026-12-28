# Instrument Selection Panel

`@widget-kit/instrument` in `libs/widget-kit/instrument` is the shared widget-kit package for widget components that react to the typed `research.instrument-selected.v1` contract.
It owns the `WkInstrumentPanel` component (`wk-instrument-panel`), which subscribes to instrument selection, exposes the selected identifier to its consumer, renders shared selection, loading, and retry states, and projects the consumer's resolved content.
The empty, loading and error states use `ds-empty-state` with `fill` and `framed` so they fill the widget content area; see [loading-states.md](../../../../docs/loading-states.md).

## Maintainer record

The package is owned by `issuer-research` and recorded in `configuration/projects/issuer-research.json` under `sharedPackages`.
Its supported consumers are `issuer-research` (`security-search`, `credit-ratings`) and `portfolio-exposure` (`portfolio-exposure`).
Changes need the maintainers' review and the cross-domain consumer validation recorded in the project registry.

## Contract

- `identity` - required `InteropIdentity` from `@interop/interop`; the widget passes its `widgetHostIdentity(this.host)` so the panel subscribes within the host's app channel and placement identity.
- `selectedInstrumentId` - two-way `model<string | null>` updated from validated `research.instrument-selected.v1` payloads; bind it with `[(selectedInstrumentId)]` and use the signal for domain lookups.
- `loading` - renders the shared loading state while the consumer resolves domain data for the selected instrument.
- `errorMessage` - when non-null and not loading, renders the shared error state with a retry action.
- `emptyIcon`, `emptyHeading`, `emptyDescription` - configure the no-selection state.
- `loadingHeading`, `loadingDescription`, `errorHeading`, `retryLabel` - configure the loading and error copy.
- `retry` - emits when the consumer's retry action is clicked.
- `testIdPrefix` - prefixes `empty`, `loading`, `error`, and `retry` `data-test` values so the widget keeps its own stable test IDs.
- The default content slot renders only after an instrument is selected and the consumer is not loading or in error; each widget projects its own result card or missing-data state.

```ts
<wk-instrument-panel
    [identity]="identity"
    [(selectedInstrumentId)]="selectedInstrumentId"
    [loading]="ratingResource.isLoading()"
    [errorMessage]="errorMessage()"
    emptyIcon="target"
    emptyHeading="No instrument selected"
    [emptyDescription]="noSelectionMessage"
    loadingHeading="Credit rating"
    errorHeading="Credit rating unavailable"
    testIdPrefix="credrat"
    (retry)="reload()"
>
    @if (rating(); as rating) {
    <!-- consumer result -->
    } @else {
    <!-- consumer missing-data state -->
    }
</wk-instrument-panel>
```

## Boundaries

- The panel never queries domain data or publishes instrument selections; each consumer keeps its own domain service, access checks, and placement-isolated view state.
- Invalid payloads are ignored, and a widget mounted after a selection shows the no-selection state until the next selection because the channel bus has no replay.
- The package depends on `@angular/core`, `@design-system/ui`, and `@interop/interop` and is registered in `createSharedConfig()` as a shared singleton.

## Supported consumers

- `credit-ratings` in `apps/widgets/investment-research/issuer-research/credit-ratings` resolves credit ratings from `@research-service/research-service`.
- `portfolio-exposure` in `apps/widgets/portfolio-management/portfolio-analysis/portfolio-exposure` resolves exposure from `@portfolio-service/portfolio-service`.

## Validation

```sh
npx nx run-many -t lint,build -p widget-kit-instrument,widgets-credit-ratings,widgets-portfolio-exposure,showcase --skip-nx-cache
npm run test:visual -- tests/compositions/research-workspace.spec.ts
```
