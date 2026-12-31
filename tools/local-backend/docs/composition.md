# Composition Directory

The `composition/` directory owns shared composition definitions, revision-checked authoring, imports, environment publications, catalogue search and composition fixture seeding for the local backend.

## Purpose

- Load and validate shared composition fixtures from `configuration/apps/<workflow-id>/composition.json`.
- Filter composition definitions by session access and workflow maintainer membership.
- Author, import and publish compositions through revision-checked use cases.
- Serve composition read, export, write, import, publication and catalogue search routes.
- Seed and normalize stored compositions and composition publications.

## Modules

- [compositions.mjs](../compositions.mjs) loads composition fixtures, validates versioned exports, seeds definitions and publications, and normalizes stored composition records.
- [composition-records.mjs](../composition/composition-records.mjs) provides composition record access, publication lookup, team access checks and workflow maintainer helpers.
- [composition-authorization.mjs](../composition/composition-authorization.mjs) authorizes composition writes.
- [composition-write-pipeline.mjs](../composition/composition-write-pipeline.mjs) prepares and commits shared composition definition updates.
- [composition-import.mjs](../composition/composition-import.mjs) implements the versioned composition import use case.
- [composition-publish.mjs](../composition/composition-publish.mjs) implements the environment publication use case.
- [composition-publish-rules.mjs](../composition/composition-publish-rules.mjs) holds pure publish access, availability and catalogue snapshot rules.
- [composition-visibility.mjs](../composition/composition-visibility.mjs) filters composition definitions for a session.
- [composition-search.mjs](../composition/composition-search.mjs) filters catalogue snapshots for search requests.
- [composition-routes.mjs](../composition/composition-routes.mjs) is the declarative route table for `/api/compositions`, `/api/environments/:environment/compositions/:workflowId` and `/api/catalogues/:environment/search`.
- [composition-authoring-handlers.mjs](../composition/composition-authoring-handlers.mjs) and [composition-publication-handlers.mjs](../composition/composition-publication-handlers.mjs) own the named route handlers.
- [composition-route-helpers.mjs](../composition/composition-route-helpers.mjs) provides route context, payload reading, result checks and catalogue snapshot helpers.
- [composition-test-helpers.mjs](../composition/composition-test-helpers.mjs) provides shared route fixtures for composition tests.

## Tests

- [composition-state.test.mjs](../composition-state.test.mjs) covers deterministic seed publication restoration.
- [composition-records.test.mjs](../composition/composition-records.test.mjs), [composition-authorization.test.mjs](../composition/composition-authorization.test.mjs) and [composition-publish-rules.test.mjs](../composition/composition-publish-rules.test.mjs) cover record access, authorization and publish rules.
- [composition-import.test.mjs](../composition/composition-import.test.mjs), [composition-write-pipeline.test.mjs](../composition/composition-write-pipeline.test.mjs), [composition-publish.test.mjs](../composition/composition-publish.test.mjs) and [composition-search.test.mjs](../composition/composition-search.test.mjs) cover authoring, import, publication and search use cases.
- [composition-routes.test.mjs](../composition/composition-routes.test.mjs), [composition-authoring-handlers.test.mjs](../composition/composition-authoring-handlers.test.mjs), [composition-publication-handlers.test.mjs](../composition/composition-publication-handlers.test.mjs) and [composition-visibility.test.mjs](../composition/composition-visibility.test.mjs) cover route tables, handlers and visibility.

## Boundaries

- [composition-state.mjs](../composition-state.mjs) and [compositions.mjs](../compositions.mjs) are the package-root public facades for composition state, authoring, publication and fixture seeding.
- Composition modules read the shared catalog through [catalog.mjs](../catalog.mjs) and the project registry through `tools/projects`.
- Compositions are persisted with the rest of the backend state through [state/state-store.mjs](../state/state-store.mjs).
