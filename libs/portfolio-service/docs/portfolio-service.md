# Portfolio Service

`portfolio-service` (`@portfolio-service/portfolio-service`) provides the domain-owned mock data adapter for portfolio exposure used by the `portfolio-exposure` project widgets.
The service imports and optionally injects `HttpClient` from `@angular/common/http`, so widgets can consume the mock data without registering an HTTP provider.
Its methods return cold RxJS `Observable`s that emit local fixture data after a random 1 to 3 second delay until backend endpoints are wired.

## Public API

Models exported from `@portfolio-service/portfolio-service`:

- `PortfolioExposure` - instrument identifier and name, portfolio name, market value, weight percent, currency, and update timestamp.

`PortfolioService` (`@Service()` singleton):

- `exposures` - readonly signal of the current in-memory exposure list.
- `getExposure(instrumentId)` - returns an Observable that emits a matching exposure or `undefined`.
- `listExposures(instrumentIds?)` - returns an Observable that emits all exposures or the subset for the supplied instrument identifiers.
- `resetPortfolios()` - restores the exposure fixtures.

Fixtures cover synthetic pilot instruments `instrument-001`, `instrument-002`, and `instrument-003`.
The service is listed as a workspace singleton in `createSharedConfig()` in `tools/module-federation/shared.ts` so the showcase host and widget remotes share one instance.

## Widget usage

Widget remotes load exposures with `resource()` from `@angular/core` and `firstValueFrom(...)` instead of `rxResource()`, because Module Federation does not share the internal Angular `rxjs-interop` chunks.

```ts
import { Service, inject, resource } from "@angular/core";
import { firstValueFrom } from "rxjs";
import { PortfolioService } from "@portfolio-service/portfolio-service";

@Service()
export class ExposureState {
    private readonly portfolios = inject(PortfolioService);

    readonly exposure = resource({
        loader: () =>
            firstValueFrom(this.portfolios.getExposure("instrument-001")),
    });
}
```

## Validation

```sh
npx nx run-many -t lint -p portfolio-service --skip-nx-cache
npx nx run-many -t build -p portfolio-service --skip-nx-cache
```
