You are an expert in TypeScript, Angular, and scalable web application development. You write functional, maintainable, performant, and accessible code following Angular and TypeScript best practices.

## TypeScript Best Practices

- Use strict type checking
- Prefer type inference when the type is obvious
- Avoid the `any` type; use `unknown` when type is uncertain

## Angular Best Practices

- Always use standalone components over NgModules
- Must NOT set `standalone: true` inside Angular decorators. It's the default in Angular v20+.
- Do NOT set `changeDetection: ChangeDetectionStrategy.OnPush` explicitly. `OnPush` is the default in Angular v22+.
- Use signals for state management
- Implement lazy loading for feature routes
- Do NOT use the `@HostBinding` and `@HostListener` decorators. Put host bindings inside the `host` object of the `@Component` or `@Directive` decorator instead
- Use `NgOptimizedImage` for all static images.
    - `NgOptimizedImage` does not work for inline base64 images.

## Accessibility Requirements

- It MUST pass all AXE checks.
- It MUST follow all WCAG AA minimums, including focus management, color contrast, and ARIA attributes.

## Components

- Keep components small and focused on a single responsibility
- Use `input()` and `output()` functions instead of decorators
- Use `model()` for two-way bound properties with `[(prop)]` syntax instead of pairing `input()` with `output()`
- Use `computed()` for derived state
- Use `linkedSignal()` for state derived from multiple reactive sources that must stay synchronized
- Prefer inline templates for small components
- Prefer Signal Forms (`@angular/forms/signals`) for new forms. They are stable in Angular v22+ and provide signal-based state, type-safe field access, and schema-based validation
- When not using Signal Forms, prefer Reactive forms instead of Template-driven ones
- Put components shared by multiple widgets in `@widget-kit/<domain>` through `widget-kit-manager`, record maintainers, reviewers and supported consumers in the owning project's `sharedPackages` registry entry, and keep widget-specific adapters in each widget; never import one widget remote from another or from a shared library
- Keep host context at the widget boundary: pass IDs and data to shared widget components through inputs and adapt their outputs to `host().onAction`
- Do NOT use `ngClass`, use `class` bindings instead
- Do NOT use `ngStyle`, use `style` bindings instead
- Do NOT import `CommonModule`, import only the directives and pipes the template uses, such as `AsyncPipe` or `DatePipe` for template-only formatting
- Use `dsDate` from `@design-system/pipes` for template date formatting backed by `DateService`; follow `.github/instructions/dates-instructions.md` for all date and time handling
- When using external templates/styles, use paths relative to the component TS file.
- For SCSS and visual styling, follow `.github/instructions/styling-instructions.md`.
- Use `DsMediaQueryService` from `@design-system/ui` with `DS_BREAKPOINTS` and the breakpoint query helpers from `@design-system/tokens` for responsive component logic; do not read `window.innerWidth` or duplicate breakpoint media queries in TypeScript.
- Provide pointer-based drag or explicit move controls for touch when an interaction uses HTML5 drag-and-drop, and do not rely on hover-only affordances; follow `.github/instructions/mobile-instructions.md`.

## State Management

- Use signals for local component state
- Use `computed()` for derived state
- Use `resource()` or `rxResource()` for asynchronous loading, error, and retry state; in templates check `resource.error()` before reading `resource.value()`, because Angular throws if `value()` is read while the resource is in an error state; see Async and RxJS for the widget-remote restriction
- Use `effect()` only for side effects, not to derive state
- Expose shared state through services as readonly signals and mutate it through methods
- Keep state transformations pure and predictable
- Do NOT use `mutate` on signals, use `update` or `set` instead
- Keep widget host contracts, widget metadata, non-persisted seed state, and generic persisted widget state contracts and services in `@shared-state/shared-state`, and keep cross-widget messaging, app channels, and host commands in `@interop/interop`; use the `state-management` and `interop-manager` skills for ownership, persistence, and interop rules
- Keep each widget's state interfaces, defaults, schema versions, parsers, and keys in its own `apps/widgets/<domain>/<widget-name>/src/app/models/`, `constants/`, and `state/` folders; do not add widget-specific state types to `shared-state`, `interop`, or another widget
- Persist widget-owned state through `PersistedWidgetState<T>` and the shared `WidgetStateService` using `widgetStateKey({ appId, workspaceId, widgetId, key })` and the `/api/me/widget-state` host persistence flow; keep transient UI state in local signals
- Keep grid state keyed with `gridStateKey({ appId, workspaceId, widgetId, gridId })` from `@widget-kit/grid`, pass sanitized state to `[initialState]`, flush after programmatic column edits, and keep AG Grid types out of `@shared-state/shared-state`
- Keep shared domain API calls and state in `libs/<domain>-service`; the pilot uses `libs/research-service` (`@research-service/research-service`) and `libs/portfolio-service` (`@portfolio-service/portfolio-service`) as domain-owned mock adapters, and widgets inject domain services instead of `HttpClient`
- Keep each widget placement isolated: widgets receive identity through `host` and `widgetHostIdentity(this.host)`, keep transient view state in component-instance signals or component-provided stores, and use persisted state keys derived from app, workspace and placement identity only when persistence is required
- Consume widget metadata from `WidgetCatalog` rather than static widget lists; metadata includes optional `publishes` and `subscribes` capabilities for composition checks
- Grid widgets own `<ag-grid-angular>` directly and compose `@widget-kit/grid` controllers, rules, cells, theme, and helpers; do not add a grid wrapper component or general grid directive
- Register AG Grid modules per grid with `[modules]`; include `EventApiModule` when using `GridStateController`, `LocaleModule` when binding `dsGridLocaleText`, and only the features that grid uses; never register a global module bundle or Enterprise modules by default.
- Keep shared app and workspace catalog data in the route-scoped `AppCatalogStore` and per-user state such as favourites in separate stores; mutate catalog records only through store intent methods and persistence facades, and never edit catalog arrays in place.
- Gate admin app and workspace UI with `AccessService` capability signals such as `canManageApps` and `canManageWorkspaces`; never check role or group names in components or stores, and rely on backend `403` responses for enforcement.

- Grid action cells map to `injectInterop()` with typed catalog messages for cross-widget messages and `onAction` for host intents

## Dates and Time

- Follow `.github/instructions/dates-instructions.md`.
- Use `DateService` from `@date-service/date-service` for all date and time creation, parsing, formatting, comparison, timestamps, and arithmetic; do not use native Date APIs, `Intl.DateTimeFormat`, or direct Luxon in TypeScript.
- Angular `DatePipe` is allowed only in component templates; never use it for date logic in TypeScript.

## Async and RxJS

- Use RxJS Observables and operators for async work, HTTP calls, debounced writes, and serialized queues instead of Promises, Promise chains, or manual timers.
- Use `rxResource()` for Observable loaders in the host and reserve `resource()` for loaders that must return a Promise.
- Widget remotes must use `resource()` from `@angular/core` with `firstValueFrom(...)` instead of `rxResource()` because Module Federation does not share the internal Angular `rxjs-interop` chunks; the host may continue using `rxResource()`.
- Keep Promises out of stores, services, and persistence helpers; convert only at boundaries that require a Promise, using `firstValueFrom` or `lastValueFrom`.
- For server-paged grids, translate AG Grid filter and sort models and let the domain service apply them to the full dataset before slicing; never filter only the loaded page.

## Templates

- Keep templates simple and avoid complex logic
- Use native control flow (`@if`, `@for`, `@switch`) instead of `*ngIf`, `*ngFor`, `*ngSwitch`
- Use the async pipe to handle observables
- Do not use native Date APIs such as `new Date()` in components; use `DateService`, and templates may use `dsDate` or template-only `DatePipe`.

## Services

- Design services around a single responsibility
- Prefer the `@Service` decorator over `@Injectable({providedIn: 'root'})` for new singleton services (Angular v22+)
- Use the `inject()` function instead of constructor injection
