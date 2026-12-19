# ADR 0014: Generate Widget Remotes with a Local Plugin

## Status

Accepted; devcontainer port forwarding amended by [ADR 0023](./0023-gateway-first-local-dev-ports.md)

## Date

2026-12-18

## Scope

- `widget`
- `tooling`

## Context

Creating a widget remote by hand requires many coordinated files: Nx project config, Rspack and Module Federation configs, remote entry, standalone preview, widget component, models, constants, metadata, manifest entry, devcontainer port forwarding, and showcase dependencies.
Manual copies drift as widget conventions change, as seen when widgets moved from `src/lib` to `src/app` and when the `-widget` suffix was removed.
The workspace needed a repeatable generator that encodes the current conventions.

## Decision

Provide a local Nx plugin in `tools/widget-plugin` with the generator `@workspace/widget-plugin:widget-library`.
The generator scaffolds `apps/widgets/<name>` with project config, federation config, Rspack config, remote entry, standalone preview, component, models, constants, metadata expose, README, and docs index.
It updates the showcase manifest, adds the port to devcontainer `forwardPorts`, adds showcase `implicitDependencies`, and enables `@nx/rspack/plugin` in `nx.json` when missing.
It uses the widget name as folder and project suffix, strips a trailing `-widget`, assigns the next free port by default, and rejects non-kebab-case names, existing directories, and used ports.
Widgets are application remotes loaded through Module Federation, so the generator does not add `tsconfig.base.json` aliases.
The generator no longer edits CI project lists because CI runs all projects by default.

## Alternatives considered

- **Copy an existing widget directory manually** - rejected because conventions drift and coordinated config edits are easy to miss.
- **Use the stock Angular remote schematic** - rejected because it lacks workspace-specific conventions such as metadata exposes, shared config helpers, manifest updates, and devcontainer ports.
- **Use a plain shell template script outside Nx** - rejected because an Nx generator integrates with workspace config updates and generator options.
- **Generate a widget library and add it as a remote separately** - rejected because widgets are application remotes and should not be published package libraries.
- **Keep per-widget CI list edits in the generator** - rejected after CI moved to running all projects through `run-many`.

## Consequences

- New widget remotes follow current conventions with one command.
- The generator must be updated whenever widget layout or shared config conventions change.
- Widget follow-up work is limited to optional seeded workspace entries and documentation updates.
- The generator leaves `tsconfig.base.json` untouched.
- Port assignment stays consistent with the manifest and devcontainer forwarding list.

## References

- [widget-library.md](../../tools/widget-plugin/docs/widget-library.md)
- [design-system-development.md](../design-system-development.md)
- `tools/widget-plugin`
- Thread "Fix widget src app configuration"
- Thread "Remove widget suffix from widget names"
- Thread "Nx run many all projects option"
