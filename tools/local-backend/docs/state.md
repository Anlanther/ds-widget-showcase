# State Directory

The `state/` directory owns loading, normalizing and atomically saving the local backend state file.

## Purpose

- Load the JSON state file from `tmp/local-backend/state.json` or a configured path and seed missing catalog, release, access policy, widget usage and per-user records.
- Normalize stored sessions, shared records and per-user state before use.
- Write state atomically through serialized JSON writes.
- Provide per-user state accessors used by route handlers.

## Modules

- [store.mjs](../state/store.mjs) creates the state store, resolves the state file path, loads and saves state atomically, exposes the in-memory state and returns per-user state records.
- [normalization.mjs](../state/normalization.mjs) defines default user state and normalizes user state and the full backend state.

## Boundaries

- This folder depends on catalog, auth, release and widget lifecycle seeds and normalizers to build a complete state object.
- [server.mjs](../server.mjs) creates and loads the store, then passes it to the request handler.
- Route handlers persist changes through the store instead of writing the state file directly.
