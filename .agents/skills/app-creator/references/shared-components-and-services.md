# Shared Components and Services

Use this reference when planning shared UI, domain services, data ownership or state ownership.

## Placement table

Apply the first matching row from `docs/shared-widget-components.md`:

| What it is                                                               | Location                                                             | Owner                                                 |
| ------------------------------------------------------------------------ | -------------------------------------------------------------------- | ----------------------------------------------------- |
| Generic UI with no domain, workbench or API knowledge                    | `libs/design-system/<domain>`                                        | `ds-manager`                                          |
| Component used identically by multiple widgets with domain behavior      | `libs/widget-kit/<domain>`                                           | `widget-kit-manager`                                  |
| Host-owned frame, chrome or content layout                               | `libs/widget-frame`                                                  | core, with `widget-manager` for integration           |
| Shared domain models and API calls                                       | `libs/<domain>-service`                                              | `mock-services-manager`                               |
| Cross-widget messaging, channels or host commands                        | `libs/interop`                                                       | `interop-manager`                                     |
| Widget contracts, metadata and persisted widget state                    | `libs/shared-state`                                                  | `state-management`                                    |
| Child component used by one widget                                       | widget-local `src/app/components`                                    | `widget-manager`                                      |
| Host-only composition                                                    | `apps/showcase`                                                      | host owner                                            |

## Shared component rules

- Identify shared component opportunities across two or more proposed widgets.
- Do not create a widget-kit library for one widget or one component.
- Create or extend shared code when a second widget needs it or shared behavior is explicitly required.
- Use one library per domain or cohesive family, not one per component.
- Never import one widget remote from another.
- Never place shared widget components in `apps/showcase`, `@interop/interop`, `@shared-state/shared-state` or another widget.
- Shared components expose explicit inputs, outputs and slots.
- Presentational components take data through inputs and report through outputs.
- API-backed shared components inject a domain service and never `HttpClient`.
- Shared components do not inject `SharedStateService`, `WidgetStateService` or depend on `WidgetHostInputs` unless deliberately designed for widget identity inputs.
- Widget-kit libraries must not import `@widget-frame/widget-frame`, showcase or widget remotes.
- Use existing toolkits instead of rebuilding: `@widget-kit/grid` for AG Grid behavior, `@widget-kit/chart` and `WkChart` for charts, `@widget-kit/chat` for chat composition.
- New widget-kit libraries require package setup, tags, build configuration, path aliases, shared config registration where shared at runtime, docs and README.
- Record new shared packages in the owning project's `sharedPackages` with maintainers, reviewers, supported consumers, compatibility window, consumer validation commands and consumer suites.
- Run `npx nx run projects:sync-codeowners` and `npx nx run projects:check`.
- Delegate placement, creation, promotion, moves and refactors to `widget-kit-manager`.

## Service rules

- Shared domain models, fixtures, transport and shared domain state live in `libs/<domain>-service`.
- Domain services are not placed in widget remotes, widget-kit, design system or showcase.
- Domain services carry matching `project:<id>` and `domain:<id>` ownership tags.
- Domain-specific fixtures stay in the domain service, not `tools/local-backend`.
- `tools/local-backend` owns catalog, session, access-policy, release and per-user state, not domain business data.
- `libs/testing-utils` owns shared test seeding and is not a runtime service.
- A service used only inside one shared widget component may start internal to the widget-kit library and moves to `libs/<domain>-service` when a second consumer appears or its state must be shared.
- Services may depend on framework and model utilities.
- Services must not depend on design system UI, widget-kit, widget remotes, showcase, interop or shared-state.
- Widgets and showcase may depend on declared services.
- Widget-kit may depend on services.
- Widgets and shared components never inject `HttpClient` directly; they inject the service, which keeps `inject(HttpClient, { optional: true })`.

## Mock service rules

Delegate implementation to `mock-services-manager` and follow its rules:

- Angular `@Service()` singleton
- cold RxJS `Observable` methods
- optional `HttpClient`
- random 1 to 3 second delay implemented once per library in `src/lib/internal/mock-response.ts`
- signal-backed state, cloned records and a reset method
- `DateService` for all date and time handling
- paged queries filter and sort the full dataset before slicing
- saves validate and mutate atomically, throwing before mutation on simulated failure
- singleton registration in `createSharedConfig()` in `tools/module-federation/shared.ts`

## Data, state and sensitivity

- Domain entities and API access live in services.
- Interop carries identifiers and event intent, never entity payloads or sensitive data.
- Per-placement user state uses the shared widget state contract.
- Shared transient state across widgets uses a shared singleton service or events plus service lookups.
- App and workspace catalog data belongs to the backend catalog, not widgets.
- Host-owned state stays in showcase.
- Mock services do not enforce identity or access.
- Hidden workspaces and readOnly widgets are UX controls, not security boundaries.
- Record sensitive entities as security or launch GAPs requiring backend authorization.
- Keep sensitive fields off the interop bus.

Use `state-management` for state ownership implementation and persistence, and `mock-services-manager` for service implementation.
