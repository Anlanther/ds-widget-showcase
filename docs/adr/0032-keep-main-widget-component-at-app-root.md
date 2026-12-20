# ADR 0032: Keep the Main Widget Component at the App Root

## Status

Accepted

## Date

2026-12-20

## Scope

- `widget`
- `widget-plugin`

## Context

Angular applications conventionally keep the root app component at the `src/app` level and use `src/app/components` for child components.
The widget generator and widget remotes previously placed the main widget component in `src/app/components/<name>.{ts,html,scss}`, alongside nothing else.
That layout made the main widget component harder to distinguish from reusable child components and discouraged composing widgets from multiple subcomponents.
`widget-kit-manager` and the shared widget component placement rules already treat `apps/widgets/<widget-name>/src/app/components/` as the home for widget-local components.
ADR 0028 records local component placement as `src/app/components/` in the context of promoting shared components.
The goal is to keep the main widget component in the standard Angular location while reserving `src/app/components/` for child components so widgets stay composable.

## Decision

Keep each widget's main component at `apps/widgets/<name>/src/app/<name>.{ts,html,scss}`.

- `src/widget.ts` imports the main component from `./app/<name>`, and `src/remote/remote-shell.ts` imports it from `../app/<name>`.
- `src/app/components/` is reserved for widget-local child components that the main widget composes.
- The main component imports models from `./models/...`, constants from `./constants/...`, and state from `./state/...`; child components in `src/app/components/` use `../../models/...`, `../../constants/...`, and `../../state/...`.
- The widget generator writes the main component files directly under `src/app/` and reserves `src/app/components/` for child components.
- The `widget-manager` and `widget-kit-manager` skills describe the app-root main component and the child-component-only `components/` folder.
- Existing widget remotes move their main component to `src/app/` and update imports accordingly.

## Alternatives considered

- **Keep the main component in `src/app/components/`** - rejected because it conflates the widget entry component with child components and differs from the standard Angular app layout.
- **Keep a flat `src/app/` folder with no `components/` folder** - rejected because child components need a clear home that signals composability and matches the promotion rules in ADR 0028.
- **Rename `components/` to `subcomponents/`** - rejected because `components/` is the established Angular and workspace convention, and the main component's location already distinguishes it.

## Consequences

- The main widget component sits where Angular developers expect an app component and is easy to spot in a remote.
- `src/app/components/` has a clear purpose as the home for child components.
- Existing widget remotes, their docs, the widget generator templates, and related skills change import paths and documented locations.
- The local component placement point in ADR 0028 applies to child components under `src/app/components/`.

## References

- [ADR 0028: Place Shared Widget Components in Widget Kit Libraries](./0028-place-shared-widget-components-in-widget-kit-libraries.md)
- [widget-manager skill](../../.agents/skills/widget-manager/SKILL.md)
- [widget-kit-manager skill](../../.agents/skills/widget-kit-manager/SKILL.md)
- [widget-library.md](../../tools/widget-plugin/docs/widget-library.md)
- [shared-widget-components.md](../shared-widget-components.md)
- [workspace.md](../workspace.md)
