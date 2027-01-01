# Cleanup and Retirement

Use this reference when removing, replacing, merging, retiring or refactoring app elements.
The authoritative widget procedure is `configuration/docs/widget-lifecycle.md`; follow it rather than inventing parallel steps.

## Widget lifecycle and retirement

1. Read the widget lifecycle record in `configuration/widgets/<widget-type>.json` and the Lifecycle report or console for status, release availability, saved placements, usage and retirement blockers.
2. Update the lifecycle record with status, `since`, `reviewBy`, notes and disposition.
   - `deprecate` or replacement intent uses `replace`, `merge` or `remove` with the required fields.
   - `replace` and `merge` require a valid `targetWidgetType`.
   - `remove` forbids a target.
3. Keep widget type, Nx project name, container, build output path and placement IDs unchanged during lifecycle and migration changes.
4. Run `npx nx run projects:check`.
5. Migrate saved user placements by adding the replacement or surviving widget in affected workspaces and removing the deprecated widget, or by the documented reset workflow for local verification.
6. Confirm persisted widget state is migrated or accepted as disposable under the widget's `stateSchemaVersion` contract.
7. Wait for recorded active usage to fall away or expire under the retention decision and confirm zero blockers before retirement.
8. Set the lifecycle status to `retired` with the same disposition when ready and run `npx nx run projects:check`.

## Delete a retired widget remote

Delete only after the widget is retired and every environment reports zero blockers:

1. Remove the widget from `widgetTypes` in `configuration/apps/<slug>/app.json` where the app does not use it.
2. Remove message usages that only the deleted widget provided and update `@interop/interop` catalogs and docs when wire values disappear.
3. Update `sharedPackages[].supportedConsumers` in `configuration/projects/<project-id>.json` when the deleted widget was a shared package consumer.
4. Remove release descriptors only when the retention decision allows deleting reviewed records; never overwrite an existing versioned asset path.
5. Delete the widget remote directory and `configuration/widgets/<widget-type>.json` in the same reviewed change.
6. Remove the widget's documentation rows and update any documents that describe the deleted widget.
7. Regenerate generated files:

```sh
npx nx run local-widget-host:sync-manifest
npx nx run projects:sync-codeowners
npx nx run ports:check
```

8. Run the cleanup validation set:

```sh
npx nx run projects:check
npx nx run releases:check
npm run docs:check
npm run test:tools
npx nx run showcase:build
```

Never reuse a retired widget type, Nx project name or container for a new widget.

## App and workspace cleanup

- Deleting a workspace removes its widget placements and persisted widget state and prunes related access policies where implemented.
- The last workspace of an app cannot be deleted.
- Deleting an app cascades into user workspace widgets, widget state, favourites, channel selections and access policies where implemented.
- Use the supported catalog deletion path or documented fixture reset workflow and record the intended cleanup.
- Update the app seed, app document and docs indexes after cleanup.
- Reset local backend state after fixture or seed changes and verify that no stale placements remain.

## Service, message and shared component cleanup

- Service removal and `createSharedConfig()` changes belong to `mock-services-manager`.
- Message contract removal, catalog metadata and wire-value stability belong to `interop-manager`.
- Shared component removal, promotion and `sharedPackages` updates belong to `widget-kit-manager`.
- Widget state schema migration and disposal decisions belong to `state-management`.
- Ownership transfer, tags, CODEOWNERS and launch-gate cleanup belong to `domain-manager`.
- Docs, index rows, READMEs and ADRs belong to `doc-manager`, `readme-manager` and `adr-creator`.

## Cleanup plan fields

Record in the Change Plan or Cleanup Plan:

- elements to remove, replace, merge or keep
- saved placement migration method
- widget state migration or disposal decision
- message, service and shared package consumers to update
- release and retention implications
- ownership and documentation updates
- generation and validation commands
- remaining blockers and confirmation status
