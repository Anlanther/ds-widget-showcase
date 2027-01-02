# Services

Part of the [Workspace Projects](../workspace-projects.md) reference.

## date-service

`date-service` is published as the `@date-service/date-service` npm package.
It provides stateless static date utilities built on Luxon for general calendar operations and financial dates.
All workspace date and time logic routes through `DateService`; see [ADR 0001](../adr/0001-architecture-decisions-dependency-boundaries-and-dates.md).

Key paths:

- `libs/date-service/src/index.ts` - public API entry point.
- `libs/date-service/src/lib/date-service.ts` - public `DateService` aggregate with tenor, schedule, and day count methods.
- `libs/date-service/src/lib/date-service.types.ts` - public option and convention types.
- `libs/date-service/src/lib/internal/calendar-date-service.ts` - creation, parsing, conversion, formatting, weekday labels, comparison, and selection methods.
- `libs/date-service/src/lib/internal/calendar-math-date-service.ts` - calendar arithmetic, boundaries, inspection, differences, ranges, and month grids.
- `libs/date-service/src/lib/internal/business-day-date-service.ts` - holiday and business day methods.
- `libs/date-service/src/lib/internal/day-count.ts` and `tenor.ts` - day count and tenor parsing helpers.
- `libs/date-service/src/lib/internal/helpers.ts` - shared internal parsing, calendar, and business day helpers.
- `libs/date-service/ng-package.json` - ng-packagr configuration.
- `libs/date-service/tsconfig.node.json` - Node CommonJS build configuration for tooling.
- `tsconfig.base.json` - defines the `@date-service/date-service` path alias to `libs/date-service/src/index.ts`.
- `libs/date-service/docs/date-service.md` - API overview, workspace date rule, and behavior conventions.

`luxon` is a peer dependency declared in `libs/date-service/package.json`.
Library builds use the `@nx/angular:package` executor and write output to `dist/libs/date-service`.
The `date-service:node-build` target compiles a Node CommonJS entry to `dist/libs/date-service-node` for `.mjs` tooling, and `local-backend:serve` depends on it.
`tools/date-service.mjs` builds it automatically when it is missing; rerun the target explicitly after changing date service sources.

## core-demo-service

`core-demo-service` is published as the `@core-demo-service/core-demo-service` npm package and owned by the `showcase-examples` project under `core`, with `project:showcase-examples` and `domain:core` tags.
It is the general reference implementation for future mock services: narrow public contracts, cold Observables, optional `HttpClient` injection, shared latency, fixture reset, failure simulation and singleton registration.
It provides a shared `CoreDemoService` with RxJS Observable mock order queries, status updates, and URL-routed grid and chart config endpoints, and it is consumed by `grid-demo`, `chart-demo`, `config-grid`, `config-chart`, and `core-filter`.
`listOrdersPage()` filters and sorts the full fixture set before slicing the requested page and returning `{ rows, total }`, so server-paged grids never filter only the loaded page.
`saveOrders()` validates and updates atomically, supports simulated failure without mutating fixtures, and returns a result on success.
Service methods return cold Observables for use with `rxResource`, `resource()` with `firstValueFrom`, `toSignal`, and `HttpClient`, with shared 1 to 3 second simulated latency from `internal/mock-response.ts`, and in-memory mock order state is shared as a singleton through `tools/module-federation/shared.ts`.

Key paths:

- `libs/core-demo-service/src/index.ts` - public API entry point.
- `libs/core-demo-service/src/lib/core-demo-service.ts` - `CoreDemoService` async mock methods, config endpoint methods, and signals.
- `libs/core-demo-service/src/lib/core-demo-service.types.ts` - public order, query, status update, grid config, and chart config types.
- `libs/core-demo-service/src/lib/core-demo-service.endpoints.ts` - config grid and config chart endpoint constants and URL matchers.
- `libs/core-demo-service/src/lib/internal/mock-demo-orders.ts` - demo order fixture data and the `createMockDemoOrders()` fixture factory exported for story fixtures.
- `libs/core-demo-service/src/lib/internal/mock-config-grid.ts` - five random grid config fixtures.
- `libs/core-demo-service/src/lib/internal/mock-config-chart.ts` - five random chart config fixtures.
- `libs/core-demo-service/src/lib/internal/mock-response.ts` - shared 1 to 3 second simulated latency helper.
- `libs/core-demo-service/docs/core-demo-service.md` - API overview, HttpClient usage, and widget examples.
- `tsconfig.base.json` - defines the `@core-demo-service/core-demo-service` path alias to `libs/core-demo-service/src/index.ts`.

Library builds use the `@nx/angular:package` executor and write output to `dist/libs/core-demo-service`.

## chat-service

`chat-service` is published as the `@chat-service/chat-service` npm package.
It provides shared chat transport models and a mock `ChatService` whose `streamReply(request)` returns a cold Observable of `ChatStreamEvent` values.
`streamReply` is the documented streaming exception to the 1 to 3 second request/response mock rule: a 400 to 800 millisecond think delay precedes a 20 to 90 millisecond delta cadence while the total reply stays inside 1 to 3 seconds, and unsubscribing cancels the stream.
Fixture keywords `code`, `tools`, `source`, and `error` select deterministic reply sequences, and the service is registered as a singleton in `tools/module-federation/shared.ts`.
See [chat-service.md](../../libs/chat-service/docs/chat-service.md).

Key paths:

- `libs/chat-service/src/index.ts` - public API entry point.
- `libs/chat-service/src/lib/chat-service.ts` - `ChatService` streaming method, request counter, and `resetChat()`.
- `libs/chat-service/src/lib/chat-service.types.ts` - chat roles, attachments, sources, tool calls, requests, and stream events.
- `libs/chat-service/src/lib/internal/mock-chat.ts` - streaming delay bounds, fixture plans, and reply builders.
- `libs/chat-service/docs/chat-service.md` - API overview, fixture keywords, delay exception, and widget usage.
- `tsconfig.base.json` - defines the `@chat-service/chat-service` path alias to `libs/chat-service/src/index.ts`.

Library builds use the `@nx/angular:package` executor and write output to `dist/libs/chat-service`.

## instrument-service

`instrument-service` is published as the `@instrument-service/instrument-service` npm package.
It provides a shared `InstrumentService` with RxJS Observable mock instrument reference and quote lookups, and imports `HttpClient` from `@angular/common/http` through an optional injection for future backend integration.
Service methods return cold Observables for use with `rxResource`, `toSignal`, and `HttpClient`, with shared 1 to 3 second simulated latency from `internal/mock-response.ts`, and in-memory mock instrument and quote state is shared as a singleton through `tools/module-federation/shared.ts`.

Key paths:

- `libs/instrument-service/src/index.ts` - public API entry point.
- `libs/instrument-service/src/lib/instrument-service.ts` - `InstrumentService` async mock methods and signals.
- `libs/instrument-service/src/lib/instrument-service.types.ts` - public instrument, quote, query, and enum types.
- `libs/instrument-service/src/lib/internal/mock-instruments.ts` - instrument and quote fixture data and the `createMockInstruments()` and `createMockQuotes()` fixture factories exported for story fixtures.
- `libs/instrument-service/src/lib/internal/mock-response.ts` - shared 1 to 3 second simulated latency helper.
- `libs/instrument-service/docs/instrument-service.md` - API overview, HttpClient usage, and widget examples.
- `tsconfig.base.json` - defines the `@instrument-service/instrument-service` path alias to `libs/instrument-service/src/index.ts`.

Library builds use the `@nx/angular:package` executor and write output to `dist/libs/instrument-service`.

## user-directory-service

`user-directory-service` is published as the `@user-directory-service/user-directory-service` npm package and owned by the `employee-directory` project under `people-rewards`, with `project:employee-directory` and `domain:people-rewards` tags.
It provides a shared `UserDirectoryService` with RxJS Observable mock user and team directory lookups and status updates, and imports `HttpClient` from `@angular/common/http` through an optional injection for future backend integration.
Typical use cases are employee and team lookups for `people-rewards` workflows, desk staffing views, and finding reviewers or approvers by department, role, team or availability status.
Service methods return cold Observables for use with `rxResource`, `toSignal`, and `HttpClient`, with shared 1 to 3 second simulated latency from `internal/mock-response.ts`, and in-memory mock directory state is shared as a singleton through `tools/module-federation/shared.ts`.

Key paths:

- `libs/user-directory-service/src/index.ts` - public API entry point.
- `libs/user-directory-service/src/lib/user-directory-service.ts` - `UserDirectoryService` async mock methods and signals.
- `libs/user-directory-service/src/lib/user-directory-service.types.ts` - public user, team, query, and enum types.
- `libs/user-directory-service/src/lib/internal/mock-directory.ts` - user and team fixture data.
- `libs/user-directory-service/src/lib/internal/mock-response.ts` - shared 1 to 3 second simulated latency helper.
- `libs/user-directory-service/docs/user-directory-service.md` - API overview, HttpClient usage, and widget examples.
- `tsconfig.base.json` - defines the `@user-directory-service/user-directory-service` path alias to `libs/user-directory-service/src/index.ts`.

Library builds use the `@nx/angular:package` executor and write output to `dist/libs/user-directory-service`.
