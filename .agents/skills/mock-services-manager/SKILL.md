---
name: mock-services-manager
description: Creates, edits, and validates shared mock service libraries under libs/*-service, including their 1 to 3 second simulated response latency, Observable API, HttpClient compatibility, fixture state, and singleton registration. Use when adding, changing, moving, or removing a mock service, changing mock response timing, or wiring a mock service into widgets.
---

# Mock Services Manager

Owns the shared mock service libraries and their simulated response behavior.
The guiding rule is that every mock service behaves like a slow remote API: cold Observables, optional HttpClient, and a random 1 to 3 second delay before each response.

## Rules

- Mock service libraries are `libs/order-service`, `libs/instrument-service`, and `libs/user-directory-service`; each exports an Angular `@Service()` singleton from its own path alias.
- Every mock service response must wait a random 1 to 3 seconds before emitting.
- Implement the delay once per library in `src/lib/internal/mock-response.ts` with `MIN_MOCK_DELAY_MS = 1000`, `MAX_MOCK_DELAY_MS = 3000`, and a random integer delay passed to RxJS `timer(...)`.
- Never return mock data synchronously, never use a fixed short delay such as `120`, and never share one timer across calls; each method call picks a fresh delay.
- Mock service methods return cold RxJS `Observable<T>` values that match the shape of `HttpClient` request Observables.
- Reserve `protected readonly http = inject(HttpClient, { optional: true })` so widgets can inject the service without calling `provideHttpClient()`, and a real endpoint can replace `mockResponse(...)` with `this.http.get(...)`, `this.http.patch(...)`, or `this.http.post(...)` without changing consumers.
- Keep fixtures in `src/lib/internal/mock-<domain>.ts`, hold current state in signals, clone emitted records so callers cannot mutate in-memory state, and expose a `reset...()` method that restores fixtures.
- Register each mock service as a workspace singleton in `createSharedConfig()` in `tools/module-federation/shared.ts` so the showcase host and widget remotes share one instance and one in-memory state.
- Consumers use `rxResource` for loading, error, and retry state, or `toSignal` in an injection context for one-shot data.
- These are not mock service libraries and do not use the delay rule: `libs/testing-utils` widget mock data (owned by the `state-management` skill) and `tools/local-backend` (a persisted HTTP backend owned by its package docs).

## Steps

1. Inventory the mock service libraries with `find_path` for `libs/*-service/src/lib/internal/mock-response.ts`, and read each package's `docs/index.md` and service document before editing.
2. When changing response timing, update `MIN_MOCK_DELAY_MS` and `MAX_MOCK_DELAY_MS` in every `mock-response.ts`, and confirm no service bypasses `mockResponse(...)` with its own `timer(...)` or `setTimeout`.
3. When adding an operation to a mock service:
   - Add or extend models and query types in the service types file.
   - Build the result inside `mockResponse(() => ...)`, cloning returned records.
   - Update in-memory state and expose updates through the emitted value when the operation mutates state.
   - Extend `reset...()` if the operation adds state.
   - Update the package's service document and its `docs/index.md` summary when the public purpose changes.
4. When creating a new mock service library, follow an existing `*-service` package layout: `project.json`, `src/index.ts`, public service types, the service class, `src/lib/internal/mock-<domain>.ts`, and `src/lib/internal/mock-response.ts`.
5. Add the new service to the workspace singleton list in `tools/module-federation/shared.ts`, add its package docs index and service document, and link the package from `docs/index.md`.
6. When updating consumer code, keep async reads in `rxResource` or `toSignal` and do not add `provideHttpClient()` just to use a mock service.

## Validation

Run lint and build for every touched library:

```sh
npx nx run-many -t lint -p order-service,instrument-service,user-directory-service --skip-nx-cache
npx nx run-many -t build -p order-service,instrument-service,user-directory-service --skip-nx-cache
```

Then verify the delay rule holds across mock services:

```sh
rg -n "MIN_MOCK_DELAY_MS|MAX_MOCK_DELAY_MS|DEFAULT_MOCK_DELAY_MS|timer\\(|setTimeout" libs/*-service/src
```

Confirm every mock service uses `MIN_MOCK_DELAY_MS` of `1000` and `MAX_MOCK_DELAY_MS` of `3000`, and no fixed short delay remains.
Run any existing unit tests for the touched libraries if they exist.

## Report

Summarize the libraries changed, the delay bounds applied, docs or indexes updated, singleton registration changes, and the validation commands and results.
Mention any library that was intentionally excluded from the delay rule and why.
