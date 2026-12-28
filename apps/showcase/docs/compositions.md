# Composition Authoring

The `Compositions` tab lets workspace admins author shared app compositions, search the deployed widget catalogue across domains and publish versioned workflow definitions without widget release rights.
The feature lives in `src/app/features/compositions/` and is opened from the admin-only `Compositions` shell tab at `/compositions`; non-admin shell navigation redirects to `/apps`; see [apps-directory.md](./apps-directory.md) for shell tab navigation.
The backend contract and state model live in [local-backend.md](../../../tools/local-backend/docs/local-backend.md), [widget-release-model.md](../../../configuration/docs/widget-release-model.md), [auth-and-access.md](./auth-and-access.md) and [ADR 0008](../../../docs/adr/0008-project-ownership-workflows-compositions-and-lifecycle.md).

## Access and workflow maintainers

- The shell exposes the Compositions tab and page only to `workspace-admin` sessions through `AccessService.isWorkspaceAdmin()`; non-admin sessions keep API-level workflow maintainer behavior without the shell authoring UI.
- Workflow maintainer authority comes from the composition owner project's `maintainers` and `reviewers` teams in `configuration/projects/<project-id>.json`.
- The shared session response includes `teams` and `workflowMaintainerProjects`, and `GET /api/projects` returns project summaries with a per-session `workflowMaintainer` flag.
- `AccessService` exposes `teams`, `workflowMaintainerProjects` and `canAuthorComposition(projectId)`, and the editor offers only maintainable owner projects.
- Composition writes and publication require an owner project maintainer or reviewer team; a write that transfers `ownerProjectId` requires access to both the current and target owner projects.
- Workflow maintainers do not gain widget release rights: widget release descriptor registration, environment pointer promotion and rollback require the owning project's release teams.
- `GET /api/compositions` and the editor hide definitions for hidden apps and hidden workspaces, and catalogue search omits hidden widgets for the signed-in session.
  Seeded definitions cover `research-workspace` and the workflow owners `research-task-routing`, `client-reporting`, `operational-risk`, `regulatory-filings`, `finance-ledger`, `treasury-ops`, `people-rewards`, `data-catalog`, `analytics-workbench` and `case-management`; see [launch-gates.md](../../../configuration/docs/launch-gates.md).

## Page layout

[compositions-page.ts](../src/app/features/compositions/compositions-page.ts) and [compositions-page.html](../src/app/features/compositions/compositions-page.html) own the page state, selected workflow, environment selector, banners and list.
The list shows every visible catalog app: app names are the row titles, and composition rows show the workflow ID, owner project, workspace count, current draft revision and publication state for the selected `development` or `preview` environment, while catalog apps without a composition show the `No composition yet` badge and a `Create composition` action.
The summary badge sits in the page header beside `New composition`, and the environment selector, refresh and import actions sit in a toolbar below the header.
The editor appears beside the list on wide screens and stacks below it at the `lg` breakpoint; an empty state asks the author to select or create a composition.
The `New composition` action starts a draft with an editable workflow ID, app select, maintainable owner project select and app-derived workspaces.
Choosing `Create composition` on an app without a composition preselects that app's workspaces and prefills the workflow ID from the app slug.
Saving a new composition selects it in the list, and the page shows status and validation error banners from `CompositionsStore`.

## Editor, placements and required links

[composition-editor.ts](../src/app/features/compositions/components/composition-editor/composition-editor.ts) owns the editable draft, dirty state, workspace selection and save, publish and export actions, and composes [composition-editor-meta.ts](../src/app/features/compositions/components/composition-editor-meta/composition-editor-meta.ts), [composition-workspace-editor.ts](../src/app/features/compositions/components/composition-workspace-editor/composition-workspace-editor.ts), [composition-placement-list.ts](../src/app/features/compositions/components/composition-placement-list/composition-placement-list.ts), [composition-link-list.ts](../src/app/features/compositions/components/composition-link-list/composition-link-list.ts), [composition-catalogue.ts](../src/app/features/compositions/components/composition-catalogue/composition-catalogue.ts), [composition-catalogue-result.ts](../src/app/features/compositions/components/composition-catalogue-result/composition-catalogue-result.ts) and [composition-editor-actions.ts](../src/app/features/compositions/components/composition-editor-actions/composition-editor-actions.ts).
[composition-draft.ts](../src/app/features/compositions/models/composition-draft.ts) holds pure helpers for default placements, adding and removing widget placements, auto-derived message links, link pruning and portable definition conversion.
Selecting an app creates one editor workspace per catalog workspace with default placements for its `widgetTypes` using widget metadata `defaultCols` and `defaultRows`.
Each placement keeps a stable `placementId`, widget type, and 12-column `x`, `y`, `cols` and `rows` fields; removing a placement removes its widget type and prunes dependent required links.
Adding a widget from catalogue search appends a placement and automatically suggests versioned required message links where a placed publisher and subscriber share a capability.
Authors can edit the message, publisher and subscribers for each link or remove links; unresolved, duplicate or incompatible links fail server validation with a visible error banner.
Saving a new composition sends `expectedRevision: 0`; editing an existing composition sends its current revision and receives the next revision from the server.
Publish is enabled only after the saved draft matches the stored revision and no local edits are pending, so publishing cannot silently ship an unsaved draft.

## Catalogue search

[composition-catalogue.ts](../src/app/features/compositions/components/composition-catalogue/composition-catalogue.ts) renders an access-filtered catalogue search powered by `GET /api/catalogues/:environment/search` and [composition-catalogue-result.ts](../src/app/features/compositions/components/composition-catalogue-result/composition-catalogue-result.ts) renders each result.
[catalogue.parsers.ts](../src/app/features/compositions/state/catalogue.parsers.ts) validates search responses through shared [response-parsing.ts](../src/app/features/compositions/state/response-parsing.ts) guards, and [compositions.store.ts](../src/app/features/compositions/state/compositions.store.ts) owns the query, domain and project filters and result loading.
Search matches widget type, name, description, category, tags, project, domain and publish or subscribe message values, and domain and project are optional filters rather than placement restrictions.
Each result shows the widget's name, type, category, domain, project, release version, tags, publish and subscribe capabilities, and unavailable state with its disabled reason.
Disabled widgets cannot be added, while widgets already placed in the active workspace show `Added`.
Catalogue results come from the active deployed catalogue snapshot, so authors see the release version and catalogue revision they are validating against.

## Versioned import and export

- `Export JSON` opens [composition-export-dialog.ts](../src/app/features/compositions/components/composition-export-dialog/composition-export-dialog.ts), which loads `GET /api/compositions/:workflowId/export` and displays the versioned `composition-export` document with `exportVersion: 1`, workflow ID, source revision, export timestamp and portable definition.
- `Import JSON` opens [composition-import-dialog.ts](../src/app/features/compositions/components/composition-import-dialog/composition-import-dialog.ts), which parses the pasted document, resolves its workflow ID and expected revision and submits it to `POST /api/compositions/import`.
- Importing content that matches the stored definition returns `imported: false`, keeps the current revision and reports an unchanged import.
- Importing changed content bumps the definition revision; stale expected revisions return `409` without changing the stored definition.
- The same versioned export contract validates reviewed composition fixtures before they are seeded into the backend.

## Publishing and validation

`Publish to <environment>` sends `PUT /api/environments/:environment/compositions/:workflowId` with the current definition revision, the current publication revision and an optional reason.
Publication requires a supported environment from the owner project record and revalidates the complete definition against the environment's candidate catalogue snapshot and the signed-in session access before mutating state.
Unavailable widgets, disabled releases, hidden or locked app, workspace or widget references, unknown widget types, invalid placements and unsupported required message links all fail with HTTP `400` and an error `details` list.
A failed publish leaves the stored definition and existing publication revision unchanged, so no partial publication is recorded.
A successful publish records a new `publicationRevision`, `definitionRevision`, `catalogueRevision`, publisher, approved teams, timestamp and optional reason and updates the editor publication badge.
Publication records are read from `GET /api/environments/:environment/compositions` and stay separate from definitions, release descriptors and per-user state.

## State and mobile behavior

`CompositionsStore` is provided on the shell route in [app.routes.ts](../src/app/app.routes.ts) next to `AppCatalogStore`.
It loads shared definitions, project summaries, environment publications and catalogue search with `rxResource()`, serializes save, import and publish mutations through [compositions.mutations.ts](../src/app/features/compositions/state/compositions.mutations.ts) with RxJS, and exposes readonly state plus intent methods.
The editor uses `linkedSignal()` for draft, dirty and publish reason state so form values reset when the selected definition changes.
The editor subcomponents exchange workspace, placement, link and catalogue changes through inputs and outputs and keep the route-scoped draft state in the editor.
On mobile, the page and editor stack to one column, controls wrap, inputs retain mobile form text sizes and touch targets use the design system helpers; `tests/shell/mobile.spec.ts` checks the composition authoring page at portrait size.

## Validation

```sh
npx nx run projects:check
npx nx run local-backend:test
npm run test:tools
npm run test:visual -- tests/compositions/composition-authoring.spec.ts tests/compositions/research-workspace.spec.ts
npm run test:visual -- tests/shell/mobile.spec.ts
```

## Related code

- [compositions-page.ts](../src/app/features/compositions/compositions-page.ts), [compositions-page.html](../src/app/features/compositions/compositions-page.html) and [compositions-page.scss](../src/app/features/compositions/compositions-page.scss) - authoring page, list, environment selector and dialogs.
- [composition-editor.ts](../src/app/features/compositions/components/composition-editor/composition-editor.ts), `.html` and `.scss` - editor orchestration, draft state and save, publish and export actions, plus the meta, workspace, placement, link, catalogue and action subcomponents in the same folder.
- [composition-import-dialog.ts](../src/app/features/compositions/components/composition-import-dialog/composition-import-dialog.ts) and [composition-export-dialog.ts](../src/app/features/compositions/components/composition-export-dialog/composition-export-dialog.ts) - versioned JSON import and export dialogs.
- [composition-draft.ts](../src/app/features/compositions/models/composition-draft.ts), [composition.model.ts](../src/app/features/compositions/models/composition.model.ts) and [composition-document.ts](../src/app/features/compositions/models/composition-document.ts) - draft helpers, typed composition, publication and catalogue models, and import document helpers.
- [compositions.store.ts](../src/app/features/compositions/state/compositions.store.ts), [compositions.mutations.ts](../src/app/features/compositions/state/compositions.mutations.ts) and [compositions.errors.ts](../src/app/features/compositions/state/compositions.errors.ts) - route state, serialized mutation queue and error messages.
- [compositions.persistence.ts](../src/app/features/compositions/state/compositions.persistence.ts), [compositions.parsers.ts](../src/app/features/compositions/state/compositions.parsers.ts), [catalogue.parsers.ts](../src/app/features/compositions/state/catalogue.parsers.ts) and [response-parsing.ts](../src/app/features/compositions/state/response-parsing.ts) - validated HTTP calls, response parsers and shared parsing guards.
- [composition-state.mjs](../../../tools/local-backend/composition-state.mjs) and [composition-search.mjs](../../../tools/local-backend/composition/composition-search.mjs) - backend import, publish validation, publication state and catalogue search.
- [composition-export.mjs](../../../tools/projects/composition/composition-export.mjs) - versioned export envelope validation and canonical content comparison.
- [state-management.md](./state-management.md) and [auth-and-access.md](./auth-and-access.md) - state ownership and workflow maintainer access.
- [app-channels.md](./app-channels.md) - workspace-scoped private routing used by multi-workspace compositions.
