# Platform Mapping

Use this reference when translating an external workflow, HTML prototype or prompt into showcase concepts or when choosing app seed fields.

## Vocabulary mapping

| External concept                              | Showcase concept                                                                                          |
| --------------------------------------------- | --------------------------------------------------------------------------------------------------------- |
| Application                                   | Catalog app seed under `configuration/apps/<slug>/app.json` and an app tab                                |
| Navigation section or workspace               | Catalog workspace inside the app seed                                                                     |
| Panel, card or widget                         | Widget remote plus a workspace placement                                                                  |
| Global selector, role banner or shell control | Existing host chrome, an ordinary widget or a host-feature GAP                                            |
| Event topic                                   | Typed `InteropMessageType` with a versioned wire value and payload                                        |
| Persona, group, role or entitlement           | Access policy subjects plus platform capabilities                                                         |
| Inline script state                           | Domain service data, widget state or host state by ownership rules                                        |
| CSS layout                                    | 12-column workspace grid and compact mobile stack                                                         |
| App overview and contracts                    | Persisted app document under `configuration/docs/app-<slug>.md`                                           |

Use generic examples in plans, references and docs.
Never copy prototype CSS, scripts or markup structure into the platform.

## App seed schema

`configuration/apps/<slug>/app.json` fields:

- `slug`: kebab-case and equal to the containing folder name.
- `ownerProjectId`: registered project ID from `configuration/projects/<project-id>.json`.
- `name`: app display name; keep within 40 characters so the admin editor round-trips.
- `description`: app summary; keep within 80 characters for the admin editor.
- `category`: canonical label from `configuration/app-categories.json`; default is `General`.
- `tags`: non-empty string array used for search and suggestions.
- `icon`: design-system icon name.
- `iconTone`: one of `neutral`, `primary`, `success`, `warning`, `danger`, `info`, `outline`.
- `workspaces`: non-empty array of workspace records.

Workspace record fields:

- `key`: stable kebab-case identifier, unique in the app.
- `label`: workspace display name.
- `icon`: design-system icon name.
- `description`: workspace summary.
- optional `badge` and `badgeVariant`; `badgeVariant` uses the same tone set.
- `layoutMode`: `fit` or `scroll`; defaults to `fit`.
- `widgetTypes`: non-empty unique array of widget type IDs in display and placement order.

## App seed lifecycle rules

- App slugs, workspace keys, app IDs, widget type IDs, widget instance IDs and placement IDs stay stable.
- The last workspace of an app cannot be deleted.
- `widgetTypes` ensures missing widgets are created for a user when an app opens.
- Removing a widget type from `widgetTypes` does not remove existing per-user placements.
- Existing placed widgets keep the instance metadata copied when they were created.
- Widget default size and seed order affect new placements; existing users keep saved placements.
- Deleting an app or workspace cascades into per-user workspace widgets, widget state, favourites, channel selections and access policies where implemented.
- Seed, policy, fixture or widget inventory changes require local backend state reset: `POST /api/dev/reset` or delete `tmp/local-backend/state.json` and restart.
- Seeds are the source-controlled app definition; runtime admin-created apps use generated UUIDs and are not the normal `app-creator` target.

## Host and widget boundary

Widgets render content inside host-owned frames and never own:

- app tabs, workspace sidebar, routing or authentication
- shell user menu, admin tabs or global notifications
- permission infrastructure or the interop bus
- host dialogs or window chrome
- global selectors or role banners unless implemented as ordinary widgets with their channel and mounting limits

Use `HostCommandService` and `HostCommandType` for host capabilities such as app and workspace navigation, navigation lock, notifications and widget dialogs.
`HostCommandType.WidgetDialogOpen` (`widget.openDialog`) opens another widget in a host-owned dialog and does not add an interop message type.

There is no in-app role switcher that live re-filters workspaces and falls back to a new user's first entitled workspace.
Identity switching happens through sign-in or logout, and logout resets runtime state.

## App documentation convention

Every reviewed app keeps a persisted document at `configuration/docs/app-<slug>.md`, indexed under an `## Apps` section in `configuration/docs/index.md`.
Use `templates/app-doc.md` for the structure and update the document on every implemented app change.
`doc-manager` owns docs structure, indexes and link validation; `app-creator` owns the app-specific content.

The app document records:

- app identity, purpose, owning project, domain, maintainers and support path
- workspace map and widget composition
- event contracts and channel topology
- data services, ownership and sensitivity
- user types, groups, roles and permission matrix
- layout decisions and workspace layout modes
- key decisions linked to ADRs
- known GAPs and follow-ups
- local run, reset and validation commands

## Non-goals

Do not re-implement or bypass shell, routing, authentication, permissions infrastructure, release tooling or the interop bus.
Do not make widgets inspect role or group names directly.
Do not treat hidden workspaces or read-only widgets as security boundaries.
