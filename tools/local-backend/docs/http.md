# HTTP Directory

The `http/` directory owns HTTP transport primitives and the local backend request dispatcher.

## Purpose

- Provide JSON responses, CORS headers, cookie helpers, session cookie handling and bounded JSON body reading.
- Map request paths and methods to route tables from every concern folder, validate sessions and convert errors into JSON responses.
- Keep transport concerns separate from route handlers and domain rules.

## Modules

- [http.mjs](../http/http.mjs) defines `HttpError`, message conversion, CORS headers, `respondJson`, `readJsonBody`, request session ID extraction, cookie parsing and session cookie helpers.
- [request-handler.mjs](../http/request-handler.mjs) composes the OAuth, catalog, composition, release, user, access policy, project and widget lifecycle route tables, matches static and `:param` routes, resolves CORS preflight, validates sessions and returns JSON errors.

## Routes

The request handler wires route tables owned by other folders:

- Health, OAuth and admin token routes from [auth/oauth-routes.mjs](../auth/oauth-routes.mjs).
- Access policy routes from [auth/access-policy-routes.mjs](../auth/access-policy-routes.mjs).
- Per-user state routes from [auth/user-routes.mjs](../auth/user-routes.mjs).
- Catalog, category and project routes from [catalog](./catalog.md).
- Composition and catalogue search routes from [composition](./composition.md).
- Release and pointer routes from [release](./release.md).
- Widget lifecycle and usage routes from [widget-lifecycle](./widget-lifecycle.md).

## Boundaries

- This folder has no domain state and does not read fixtures directly.
- Route handlers receive the state store and session checker from [server.mjs](../server.mjs) through [request-handler.mjs](../http/request-handler.mjs).
- Errors are represented as `HttpError` values or ordinary errors and serialized by this folder.
