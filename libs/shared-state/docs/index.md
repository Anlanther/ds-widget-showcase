# Documentation Index

Index of all documentation in this folder.
Keep this file up to date whenever documents are added, renamed, or removed.

## Root

| Document                                                     | Summary                                                                                                                                                                  | Read when                                                                                                      |
| ------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------- |
| [widget-contract.md](./widget-contract.md)                   | Widget host input contract, instance identity, widget actions, and the boundary between host state and widget-owned remote state.                                        | Changing host input contracts, instance identity, widget actions, or host-remote state boundaries.             |
| [widget-metadata.md](./widget-metadata.md)                   | Widget-level catalog metadata contract, `publishes` and `subscribes` capability metadata, remote `./Metadata` expose, validation guard, and host runtime discovery flow. | Changing widget catalog metadata, capability metadata, remote `./Metadata` exposure, validation, or discovery. |
| [widget-state.md](./widget-state.md)                         | Non-persisted host-supplied widget seed state, opaque mock seeding, and fallback defaults for widgets.                                                                   | Changing host-supplied widget seeds, mock seeding, or widget fallback defaults.                                |
| [widget-state-persistence.md](./widget-state-persistence.md) | Generic persisted widget state contract, `WidgetStateService`, `PersistedWidgetState<T>`, host persistence flow, and backend limits.                                     | Persisting widget-owned state, changing widget state keys or schemas, or wiring host widget state persistence. |
