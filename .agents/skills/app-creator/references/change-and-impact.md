# Change and Impact

Use this reference when changing an existing app, planning an evolution or deciding whether a fast path applies.

## Existing app change workflow

1. Read `configuration/docs/app-<slug>.md`, `configuration/apps/<slug>/app.json`, the relevant widgets, metadata, services, message types, access policies and tests.
2. State the requested change, its motivation and affected personas.
3. Classify the change: workspace change, widget addition or edit, event change, permission change, layout change, cleanup or fast path.
4. Build the Change Plan from `templates/change-plan.md`.
5. Confirm with the user before editing, except for allowed fast-path changes.
6. Implement through the owning skills in dependency order.
7. Update `configuration/docs/app-<slug>.md` and the nearest docs index.
8. Reset local backend state when seeds, policies or fixtures changed.
9. Run targeted validation and report.

## Impact analysis fields

Record for every non-fast-path change:

- affected workspaces, widgets, services, message types, policies, layout, tests and docs
- whether the change is additive, replacing, deprecating or removing
- persisted user placement impact
- widget state schema and migration impact
- access policy and user type impact
- interop wire compatibility
- cleanup or retention requirements
- validation scope and rollback notes

## Seed and placement compatibility

- `widgetTypes` ensures missing widgets are created for a user when an app opens.
- Removing a widget type from a seed does not remove existing per-user placements.
- Existing placed widgets keep instance metadata copied when they were created.
- Renaming widget metadata does not rewrite existing placement metadata.
- Widget default size and seed order affect new placements; existing users keep saved placements.
- Workspace `layoutMode` changes apply to the workspace view, while saved widget placements stay as stored.
- App slugs, workspace keys, app IDs, widget type IDs, instance IDs, placement IDs and wire values stay stable.
- The last workspace of an app cannot be deleted and is rejected with `409`.
- Deleting an app or workspace cascades into per-user workspace widgets, widget state, favourites, channel selections and access policies where implemented.
- Changing a widget's persisted state shape requires a `stateSchemaVersion` decision and migration or disposal plan.

## Contract compatibility

- Check every publisher and subscriber before changing a message type or payload.
- Keep wire values stable unless a deliberate migration is documented.
- Remove or rename message usages only with `interop-manager` and `configuration/docs/widget-lifecycle.md` steps.
- Update widget metadata `publishes` and `subscribes` with contract changes.
- Update service consumers and `createSharedConfig()` registration when service APIs or state change.
- Update `sharedPackages` supported consumers and consumer suites when shared packages change.

## Permission and user impact

- Changing a policy selector role or group can invalidate or drop selectors during normalization.
- Changing roles or capabilities affects every app and policy that references them.
- Adding or changing user types requires `access-manager` recipes and explicit confirmation for identity baseline changes.
- Update the app permission matrix and test allowed, hidden, readOnly and locked outcomes for every persona affected.

## Documentation updates

Every implemented change updates `configuration/docs/app-<slug>.md` using `templates/app-doc.md`.
Update the nearest docs index when documents are added or their purpose changes.
Record significant decisions and rejected alternatives with `adr-creator`.
Use `doc-manager` for docs and index structure and `readme-manager` only when README content changes.

## Fast path

Allowed for small unambiguous changes:

- adding an existing widget to a workspace
- reordering `widgetTypes`
- updating app or workspace metadata
- changing a workspace `layoutMode`
- updating app documentation

Fast path requirements:

- preserve stable IDs
- check existing user placement and state impact
- update app documentation
- report GAPs
- run targeted validation

Do not use the fast path for new widgets, new services, message contract changes, permission or identity changes, cleanup or retirement.
