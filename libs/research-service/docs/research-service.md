# Research Service

`research-service` (`@research-service/research-service`) provides the domain-owned mock data adapter for issuer research credit ratings used by the `issuer-research` project widgets.
The service imports and optionally injects `HttpClient` from `@angular/common/http`, so widgets can consume the mock data without registering an HTTP provider.
Its methods return cold RxJS `Observable`s that emit local fixture data after a random 1 to 3 second delay until backend endpoints are wired.

## Public API

Models exported from `@research-service/research-service`:

- `CreditRating` - instrument identifier, issuer name, rating, outlook, rating agency, and update timestamp.
- `CreditOutlook` - `"positive"`, `"stable"`, or `"negative"`.

`ResearchService` (`@Service()` singleton):

- `ratings` - readonly signal of the current in-memory credit rating list.
- `getCreditRating(instrumentId)` - returns an Observable that emits a matching credit rating or `undefined`.
- `listCreditRatings(instrumentIds?)` - returns an Observable that emits all ratings or the subset for the supplied instrument identifiers.
- `resetResearch()` - restores the credit rating fixtures.

Fixtures cover synthetic pilot instruments `instrument-001`, `instrument-002`, and `instrument-003`.
The service is listed as a workspace singleton in `createSharedConfig()` in `tools/module-federation/shared.ts` so the showcase host and widget remotes share one instance.

## Widget usage

Widget remotes load ratings with `resource()` from `@angular/core` and `firstValueFrom(...)` instead of `rxResource()`, because Module Federation does not share the internal Angular `rxjs-interop` chunks.

```ts
import { Service, inject, resource } from "@angular/core";
import { firstValueFrom } from "rxjs";
import { ResearchService } from "@research-service/research-service";

@Service()
export class RatingState {
    private readonly research = inject(ResearchService);

    readonly rating = resource({
        loader: () =>
            firstValueFrom(this.research.getCreditRating("instrument-001")),
    });
}
```

## Validation

```sh
npx nx run-many -t lint -p research-service --skip-nx-cache
npx nx run-many -t build -p research-service --skip-nx-cache
```
