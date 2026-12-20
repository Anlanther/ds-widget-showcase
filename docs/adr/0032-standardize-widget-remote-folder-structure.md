# ADR 0032: Standardize Widget Remote Folder Structure

## Status

Accepted

## Date

2026-12-20

## Scope

- `widget`

## Context

Widget remotes are generated with the main component at `src/app/<name>.{ts,html,scss}` plus `src/app/models/` and `src/app/constants/`.
Child components belong in `src/app/components/`, and complex widgets now also own component-provided state services, grid binding companions, and pure state helpers.
When Core Grid introduced its state service, its files were placed under `src/app/state/core-grid/`.
That nested folder held a single widget state domain, so the extra `core-grid/` layer was redundant and would make simple widgets look more fragmented than necessary.
The team asked whether more state domains are expected and requested uniform folder rules for every widget remote so contributors and agents place new files consistently.

The widget layout needs to work for all three cases: simple widgets that keep state in the component or a few signals, widgets with one substantial local state domain, and future widgets with multiple independent state domains.
It also has to keep the main component, child components, models, constants, and state files easy to locate without turning every widget into a deep folder tree.

## Decision

Every widget remote under `apps/widgets/<name>/src/app/` follows this layout:

```text
<name>.{ts,html,scss}
components/<child>/<child>.{ts,html,scss}
state/<name>.store.ts              # optional, when the widget has substantial local state
models/<thing>.model.ts
constants/<thing>.constants.ts
```

- **Main component** - Keep the widget entry component at `src/app/<name>.{ts,html,scss}` and expose it as `./Widget`.
- **Child components** - Put each widget-local child component in its own folder under `src/app/components/<child>/` with `<child>.{ts,html,scss}` files; never place child component files next to the main component or import child components from another widget.
- **State folder** - When a widget needs substantial local state, create `src/app/state/` and keep that single widget state domain directly inside it.
  Name the widget state service `<name>.store.ts`, and keep companion binding services and pure state helpers in the same folder with descriptive names such as `<name>-grid-session.ts` or `<domain>-query.mapper.ts`.
  Do not add a nested `state/<widget-name>/` or `state/<domain>/` folder for one store.
  Create a `state/<domain>/` subfolder only when a single widget owns multiple independent state domains.
- **Simple widgets** - Simple widgets keep component-local state in the component and do not create an empty `state/` folder.
- **Models and constants** - Keep widget state interfaces, defaults, and type guards in `src/app/models/` and `src/app/constants/`, one concept or concern per file.
- **Imports** - From the main component in `src/app/`, use `./models/...`, `./constants/...`, and `./state/...`.
  From child components in `src/app/components/<child>/`, use `../../models/...`, `../../constants/...`, and `../../state/...`.
  From files in `src/app/state/`, use `../models/...` and `../constants/...`.
- **Widget tests** - Keep widget-local Playwright tests in `apps/widgets/<name>/tests/` with an app-local `playwright.config.ts`; see ADR 0033.
- **Documentation and skills** - Encode these rules in the `widget-manager` and `state-management` skills so new files and generators follow the same layout.

## Alternatives considered

- **Nest every widget's state under `state/<widget-name>/`** - rejected because a widget remote is already the state domain boundary, so repeating the widget name under `state/` adds depth without adding ownership clarity.
- **Copy showcase feature state folders by default** - rejected because showcase features can contain several independent state domains, while most widget remotes have one widget-level state domain; keep the domain subfolder rule for cases that actually have multiple domains.
- **Flatten all widget files into `src/app/`** - rejected because component, state, model, and constant files become hard to scan as a widget grows, and it contradicts the existing `components/`, `models/`, and `constants/` conventions.
- **Create `state/` for every widget** - rejected because simple widgets keep state in component signals and should not be forced into an empty state folder.

## Consequences

- Widget remotes have a predictable, shallow layout that scales from simple components to complex stateful widgets.
- Core Grid state files live at `src/app/state/core-grid.store.ts`, `src/app/state/core-grid-grid-session.ts`, and `src/app/state/order-query.mapper.ts`.
- Agents and contributors can place files and resolve relative imports without guessing whether a nested container folder is expected.
- Future widgets with multiple independent state domains can introduce `state/<domain>/` while keeping the rest of the layout unchanged.

## References

- [ADR 0031: Use Component-Provided State Services for Complex Widgets](./0031-use-component-provided-state-services-for-complex-widgets.md)
- [ADR 0033: Keep Widget-Local Tests in Widget Remotes](./0033-keep-widget-local-tests-in-widget-remotes.md)
- [widget-manager skill](../../.agents/skills/widget-manager/SKILL.md)
- [state-management skill](../../.agents/skills/state-management/SKILL.md)
- [Core Grid widget docs](../../apps/widgets/core-grid/docs/core-grid.md)
