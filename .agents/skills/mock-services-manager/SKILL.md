---
name: mock-services-manager
description: Creates, edits, and validates shared mock service libraries under libs/*-service, including their 1 to 3 second simulated response latency, Observable API, HttpClient compatibility, fixture state, and singleton registration. Use when adding, changing, moving, or removing a mock service, changing mock response timing, or wiring a mock service into widgets or shared widget components.
---

# Mock Services Manager

Owns the shared mock service libraries and their simulated response behavior.
The guiding rule is that every mock service behaves like a slow remote API: cold Observables, optional HttpClient, and a random 1 to 3 second delay before each response.
`app-creator` plans app-level service boundaries and delegates service implementation here; this skill owns service library structure, location and mock behavior.

## Rules

- Mock service libraries include `libs/core-demo-service`, `libs/instrument-service`, `libs/user-directory-service` and `libs/chat-service`; each exports an Angular `@Service()` singleton from its own path alias.
- `libs/date-service` is a shared core date utility rather than a mock domain service and stays outside the domain service rule; `libs/core-demo-service` is the canonical reference implementation owned by `showcase-examples` under `core`; and `libs/user-directory-service` is owned by `employee-directory` under `people-rewards` for employee and team lookups, desk staffing views and reviewer or approver discovery. Those owned services use narrow public contracts for their consumers, while `libs/instrument-service` and `libs/chat-service` remain shared mock domain services and `tools/local-backend` is the separate local HTTP mock backend.
- `tools/local-backend` owns release descriptor, environment pointer, catalogue snapshot, disabled widget and audit records with expected-revision checks, access filtering and deterministic fixture reset; do not add those records to mock service libraries. Seed them from `configuration/projects`, `configuration/apps`, `configuration/releases`, `configuration/environments` and `configuration/host`, and add negative tests for `400`, `403` and `409` cases beside the happy path.
- Widgets and `@widget-kit/*` shared components consume services through injection; components never inject `HttpClient` directly.
- Every mock service response must wait a random 1 to 3 seconds before emitting.
- Implement the delay once per library in `src/lib/internal/mock-response.ts` with `MIN_MOCK_DELAY_MS = 1000`, `MAX_MOCK_DELAY_MS = 3000`, and a random integer delay passed to RxJS `timer(...)`.
- Never return mock data synchronously, never use a fixed short delay such as `120`, and never share one timer across calls; each method call picks a fresh delay.
- Mock service methods return cold RxJS `Observable<T>` values that match the shape of `HttpClient` request Observables.
- Reserve `protected readonly http = inject(HttpClient, { optional: true })` so widgets and shared widget components can inject the service without calling `provideHttpClient()`, and a real endpoint can replace `mockResponse(...)` with `this.http.get(...)`, `this.http.patch(...)`, or `this.http.post(...)` without changing consumers.
- Keep fixtures in `src/lib/internal/mock-<domain>.ts`, hold current state in signals, clone emitted records so callers cannot mutate in-memory state, and expose a `reset...()` method that restores fixtures.
- Use `DateService` from `@date-service/date-service` for mock service timestamps (`nowISO()`, `nowMillis()`), date filter parsing and comparison, and date validation; never use native Date APIs or direct Luxon, and add `@date-service/date-service` as a dependency when the library uses it.
- Register each mock service as a workspace singleton in `createSharedConfig()` in `tools/module-federation/shared.ts` so the showcase host, widget remotes, and shared widget components share one instance and one in-memory state.
- Consumers use `rxResource` in the host for loading, error, and retry state, `resource()` from `@angular/core` with `firstValueFrom` inside widget remotes, or `toSignal` in an injection context for one-shot data. Widget remotes must not use `rxResource` because Module Federation does not share the internal Angular `rxjs-interop` chunks.
- Paged query methods filter and sort the full fixture or dataset before slicing the requested page and return both `rows` and `total`; never filter or sort only the loaded page.
- Save methods validate all updates and mutate state atomically; when a simulated failure option is provided, throw before mutating so callers can revert without partial writes.
- `libs/chat-service` is the documented streaming exception: `streamReply(request)` emits a cold Observable of `ChatStreamEvent` values with a 400 to 800 ms think delay, a 20 to 90 ms delta cadence, a 1 to 3 second total duration, and cancellation on unsubscribe. It does not use `mock-response.ts` or the per-response delay; keep its constants in `src/lib/internal/mock-chat.ts` and keep total duration within `MIN_STREAM_TOTAL_MS` and `MAX_STREAM_TOTAL_MS` (1000 and 3000) while preserving the delta cadence.
- These are not mock service libraries and do not use the delay rule: `libs/testing-utils` widget mock data (owned by the `state-management` skill) and `tools/local-backend` (a persisted HTTP backend owned by its package docs).

## Steps

1. Inventory the mock service libraries with `find_path` for `libs/*-service/src/lib/internal/mock-response.ts`, and read each package's `docs/index.md` and service document before editing.
2. When changing response timing, update `MIN_MOCK_DELAY_MS` and `MAX_MOCK_DELAY_MS` in every `mock-response.ts`, and confirm no service bypasses `mockResponse(...)` with its own `timer(...)` or `setTimeout`.
3. When adding an operation to a mock service:
    - Add or extend models and query types in the service types file.
    - Build the result inside `mockResponse(() => ...)`, cloning returned records.
    - For paged queries, apply filters and sorts to the full dataset before slicing and return `{ rows, total }`.
    - For saves, validate first and apply atomically; a simulated failure option must throw without changing in-memory state.
    - Update in-memory state and expose updates through the emitted value when the operation mutates state.
    - Extend `reset...()` if the operation adds state.
    - Update the package's service document and its `docs/index.md` summary when the public purpose changes.
    - When a widget or shared widget component needs a new API operation, extend the existing domain service instead of calling `HttpClient` from the component.
4. When creating a new mock service library, follow an existing `*-service` package layout: `project.json`, `src/index.ts`, public service types, the service class, `src/lib/internal/mock-<domain>.ts`, and `src/lib/internal/mock-response.ts`.
   Place domain-specific fixtures in `libs/<domain>-service`, keep the public contract narrow, tag the library with `project:<id>` and `domain:<id>`, and add a matching negative or missing-data case when a widget must handle unsupported identifiers.
   A service used only inside one shared widget component may start as an internal service in its widget-kit library and move here when a second consumer appears or its state must be shared.
5. Add the new service to the workspace singleton list in `tools/module-federation/shared.ts`, add its package docs index and service document, and link the package from `docs/index.md`.
   Add every new `@widget-kit/<domain>` package to `createSharedConfig()` as well.
6. When updating consumer code, keep async reads in `rxResource` in the host, `resource()` with `firstValueFrom` in widget remotes, or `toSignal` for one-shot data, and do not add `provideHttpClient()` just to use a mock service.
   Shared widget components inject the domain service and keep transport out of component classes; avoid `rxResource` in code rendered by widget remotes.

## Validation

Run lint and build for every touched library:

```sh
npx nx run-many -t lint -p core-demo-service,instrument-service,chat-service,user-directory-service --skip-nx-cache
npx nx run-many -t build -p core-demo-service,instrument-service,chat-service,user-directory-service --skip-nx-cache
npx nx run projects:check
npx nx run releases:check
```

Then verify the delay rule holds across mock services:

```sh
rg -n "MIN_MOCK_DELAY_MS|MAX_MOCK_DELAY_MS|DEFAULT_MOCK_DELAY_MS|timer\\(|setTimeout" libs/*-service/src
```

Confirm every request/response mock service uses `MIN_MOCK_DELAY_MS` of `1000` and `MAX_MOCK_DELAY_MS` of `3000`, without fixed short delays; `libs/chat-service` is the documented streaming exception and must keep its `MIN_STREAM_TOTAL_MS` and `MAX_STREAM_TOTAL_MS` bounds and delta cadence instead.
Include any consuming `widget-kit-<domain>` and `widgets-<name>` projects in lint and build validation when service APIs or state change.
Run any existing unit tests for the touched libraries if they exist.
Verify mock services contain no native date usage:

```sh
rg -n "new Date|Date\.now|Date\.parse|Date\.UTC|from \"luxon\"|from 'luxon'" libs/*-service/src
```

Run `showcase-rubric` when service changes complete a widget or app change, or when a standalone service library change needs a conformance score and core requests in the report.

## Report

Summarize the libraries changed, the delay bounds applied, docs or indexes updated, singleton registration changes, shared widget component or widget consumers updated, and the validation commands and results.
Mention any library that was intentionally excluded from the delay rule and why.
