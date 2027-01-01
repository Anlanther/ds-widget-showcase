# Instrument Service

`instrument-service` (`@instrument-service/instrument-service`) provides shared Angular services for instrument reference data and market quotes in widgets and shared widget components.
The service imports and optionally injects `HttpClient` from `@angular/common/http`, so widgets and shared widget components can consume the mock data without registering an HTTP provider.
Its methods return cold RxJS `Observable`s that emit local fixture data after a random 1 to 3 second delay until backend endpoints are wired.

Fixtures include the synthetic demo instruments `instrument-001` through `instrument-004` used by the chart demo widget, alongside the broader mock instrument and quote set.

## Public API

Models exported from `@instrument-service/instrument-service`:

- `Instrument` - identity, symbol, name, type, asset class, currency, exchange, ISIN, status, lot size, tick size, sector, and update timestamp.
- `InstrumentQuote` - instrument reference, bid, ask, last, previous close, change, change percent, volume, and quote timestamp.
- `InstrumentType` - `"equity"`, `"etf"`, `"bond"`, `"fund"`, `"option"`, `"future"`, or `"fx"`.
- `AssetClass` - `"equities"`, `"fixedIncome"`, `"multiAsset"`, `"derivatives"`, or `"cash"`.
- `InstrumentStatus` - `"active"`, `"halted"`, or `"delisted"`.
- `InstrumentQuery` - optional search, type, asset class, currency, exchange, and status filters.
- `createMockInstruments()` - returns a fresh copy of the instrument fixtures for Storybook story fixtures and test setup without awaiting the mock latency.
- `createMockQuotes()` - returns a fresh copy of the quote fixtures for Storybook story fixtures and test setup without awaiting the mock latency.

`InstrumentService` (`@Service()` singleton):

- `instruments` - readonly signal of the current in-memory instrument list.
- `quotes` - readonly signal of the current in-memory quote list.
- `activeInstruments` - computed signal of instruments with an `"active"` status.
- `listInstruments(query?)` - returns an Observable that emits instruments matching the query after the mock delay.
- `getInstrument(instrumentId)` - returns an Observable that emits a matching instrument or `undefined`.
- `getInstrumentBySymbol(symbol)` - returns an Observable that emits a matching instrument by case-insensitive symbol or `undefined`.
- `searchInstruments(term)` - returns an Observable that emits instruments matching the symbol, name, ISIN, sector, or exchange text.
- `getQuote(instrumentId)` - returns an Observable that emits the quote for an instrument or `undefined`.
- `listQuotes(instrumentIds?)` - returns an Observable that emits all quotes or the subset for the supplied instrument identifiers.
- `resetInstruments()` - restores the instrument and quote fixtures.

## HttpClient usage

The service reserves `protected readonly http` via `inject(HttpClient, { optional: true })`.
The optional injection lets widgets import the service without adding `provideHttpClient()`, while giving future HTTP implementations access to the client.
Each method returns `Observable<T>`, matching `HttpClient` request signatures, so a real endpoint can replace `mockResponse(...)` with `this.http.get(...)` without changing consumers.

## Widget usage

For async loading, error, and retry state, wrap the Observable methods with `rxResource` and compose the requests with RxJS operators:

```ts
import { Service, inject } from "@angular/core";
import { rxResource } from "@angular/core/rxjs-interop";
import { map, switchMap } from "rxjs";
import { InstrumentService } from "@instrument-service/instrument-service";

@Service()
export class InstrumentWatchlistState {
    private readonly instrumentService = inject(InstrumentService);

    readonly watchlist = rxResource({
        stream: () =>
            this.instrumentService
                .listInstruments({ status: "active" })
                .pipe(
                    switchMap((instruments) =>
                        this.instrumentService
                            .listQuotes(
                                instruments.map((instrument) => instrument.id),
                            )
                            .pipe(map((quotes) => ({ instruments, quotes }))),
                    ),
                ),
    });

    reload(): void {
        this.watchlist.reload();
    }
}
```

For a simple one-shot signal without resource loading state, use `toSignal` in an injection context with an initial value:

```ts
import { toSignal } from "@angular/core/rxjs-interop";

readonly instruments = toSignal(
    this.instrumentService.listInstruments({ status: "active" }),
    { initialValue: [] },
);
```

The service is listed as a workspace singleton in `createSharedConfig()` in `tools/module-federation/shared.ts`, so the showcase host, widget remotes, and shared widget components share one service instance and one in-memory mock instrument state.
Shared widget components in `@widget-kit/*` inject `InstrumentService` the same way and keep transport out of component classes.

## Validation

```sh
npx nx run-many -t lint -p instrument-service --skip-nx-cache
npx nx run-many -t build -p instrument-service --skip-nx-cache
```
