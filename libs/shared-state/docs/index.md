# Documentation Index

Index of all documentation in this folder.
Keep this file up to date whenever documents are added, renamed, or removed.

## Root

| Document                                   | Summary                                                                                                                            | Read when                                                                                                 |
| ------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------- |
| [grid-state.md](./grid-state.md)           | Shared grid state snapshot map, grid identity keys, host persistence handler wiring, hydration, removal pruning, and logout reset. | Persisting widget grid state, changing grid state keys or pruning, or wiring host grid state persistence. |
| [widget-contract.md](./widget-contract.md) | Widget host input contract, instance identity, widget actions, and the boundary between host state and widget-owned remote state.  | Changing host input contracts, instance identity, widget actions, or host-remote state boundaries.        |
| [widget-metadata.md](./widget-metadata.md) | Widget-level catalog metadata contract, remote `./Metadata` expose, validation guard, and host runtime discovery flow.             | Changing widget catalog metadata, remote `./Metadata` exposure, validation, or discovery.                 |
| [widget-state.md](./widget-state.md)       | Generic shared widget state service, opaque host mock seeding, widget-owned state defaults, and adding state for a new widget.     | Changing shared widget state service, mock seeding, widget defaults, or adding widget state.              |
