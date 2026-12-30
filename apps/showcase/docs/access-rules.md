# Access Rules and Effective Decisions

The local backend computes effective access decisions for every app, workspace, and widget in a session, and the client consumes them without checking role or group names.
OAuth, sessions, roles, and capability enforcement are documented in [auth-and-access.md](./auth-and-access.md), and app cards and access filtering in [apps-directory.md](./apps-directory.md).
[ADR 0007](../../../docs/adr/0007-state-persistence-auth-and-app-catalog.md) records the access model.

## Decision model

- An `AccessDecision` is `visible`, `locked`, or `hidden`, and `EffectiveAccess` maps app IDs, workspace IDs, and workspace widget types to decisions.
- The backend evaluates persona groups against its rules and omits resources that resolve to `visible`, so any unlisted resource defaults to visible.
- `combineAccess()` keeps the most restrictive decision along the chain, ordered `visible`, then `locked`, then `hidden`.
- `AccessService.appDecision()` returns visible for legacy `created:` app IDs and session decisions for catalog app IDs; `workspaceDecision()` combines app and workspace decisions, and `widgetDecision()` combines workspace and widget decisions.
- `GET /api/apps` omits apps and workspaces that resolve to `hidden` for the session and returns locked items for client decoration.
- `GET /api/catalogues/:environment` and `GET /api/catalogues/:environment/search` apply the same decisions to deployed catalogue entries: a widget is omitted when every catalog workspace referencing it resolves hidden for the session, so viewer catalogue snapshots and search results exclude `credit-ratings` and `portfolio-exposure`.
- Domain and project ownership tags are not permission rules and grant no data access; access comes from backend capabilities and access rules only.

## Personas

[mock-identity.mjs](../../../tools/local-backend/auth/mock-identity.mjs) defines the sign-in personas.

| Persona   | Role               | Groups                                          | Fixture teams                                                                                    |
| --------- | ------------------ | ----------------------------------------------- | ------------------------------------------------------------------------------------------------ |
| `admin`   | `workspace-admin`  | `showcase-admins`, `design-system`, `analytics` | Every workflow and widget project fixture team                                                   |
| `analyst` | `workspace-member` | `showcase-members`, `analytics`                 | Investment research, workflow automation, client reporting, risk management, analytics reporting |
| `viewer`  | `workspace-viewer` | `showcase-viewers`                              | None                                                                                             |

Mock personas carry fixture `teams` separately from display `groups`; real deployments map environment approvers and workflow maintainers to real review teams.

## Rule tables

- The mock rule tables in [access-rules.mjs](../../../tools/local-backend/auth/access-rules.mjs) key full catalog and workspace IDs for active rules and keep compatibility entries for seeded demo IDs such as `seed:team`, `foundations`, `studio`, and `analytics`; add new rules with full catalog and workspace IDs.
- Each rule lists `hiddenFor` and `lockedFor` groups with a user-facing reason; hidden wins over locked.
- The research pilot adds explicit rules keyed by catalog IDs: the `builtin:portfolio-desk` app is hidden for `showcase-viewers`, the `app:builtin:research-workspace:research` workspace is locked read-only for `showcase-viewers`, and the `credit-ratings` and `portfolio-exposure` widgets inside that workspace are hidden for `showcase-viewers`.
- Seeded catalog apps and workspaces without explicit rules resolve visible for every persona, including `builtin:interopability-test`, `builtin:console-lab`, `builtin:orders`, `builtin:ai-chat`, the `Research Workspace` app itself, and the workflow apps.
- Hidden widget types stay hidden from the viewer catalogue even inside visible workflow apps, because access combines restrictions across workspaces.

## Where decisions are applied

- The Apps Directory and My apps views filter hidden apps out of their lists and suggestions, and [app-access.ts](../src/app/features/apps/state/app-access.ts) decorates locked cards with `locked` and `lockReason`; locked cards render disabled and card open handlers ignore them.
- The workspace sidebar renders the catalog workspaces returned for the session, which omits hidden workspaces.
- [workspace-grid.ts](../src/app/features/workbench/components/workspace-grid/workspace-grid.ts) omits hidden widget instances and passes locked widget views to [workspace-grid-stack.ts](../src/app/features/workbench/components/workspace-grid/workspace-grid-stack/workspace-grid-stack.ts) and [workspace-grid-canvas.ts](../src/app/features/workbench/components/workspace-grid/workspace-grid-canvas/workspace-grid-canvas.ts), which render locked widgets with `manageable` false and disable drag and resize for them.
- [widget-menu.ts](../src/app/features/workbench/components/widget-menu/widget-menu.ts) omits hidden widgets from the widget menu and shows locked widgets disabled with their reason.
- Shared composition reads at `/api/compositions` and exports omit definitions for hidden apps and workspaces, publications at `/api/environments/:environment/compositions` apply the same filtering, and publish validation rejects hidden or locked app, workspace, and widget references as restricted before any publication record changes; see [ADR 0008](../../../docs/adr/0008-project-ownership-workflows-compositions-and-lifecycle.md).
- The `Compositions` page offers only maintainable owner projects in its editor, disables save and publish without workflow maintainer access, and relies on backend `403` responses for enforcement; catalogue search only shows visible widgets and marks unavailable entries.
- UI filtering, admin-only shell tab visibility, and capability-gated controls are a UX layer only; capability checks, catalog validation, hidden filtering, workflow maintainer authorization, and user-scoped sessions in the local backend remain the write boundary.

## Related code

- [access.service.ts](../src/app/core/state/access.service.ts) and [access.model.ts](../src/app/core/state/access.model.ts) - decision accessors, `combineAccess()`, `VISIBLE_ACCESS`, and `EMPTY_ACCESS`.
- [app-access.ts](../src/app/features/apps/state/app-access.ts) and [my-apps.ts](../src/app/features/apps/my-apps.ts) - locked card decoration and hidden-app filtering before favourites and suggestions.
- [access-rules.mjs](../../../tools/local-backend/auth/access-rules.mjs) and [mock-identity.mjs](../../../tools/local-backend/auth/mock-identity.mjs) - rule tables, persona groups, and fixture teams.
- [auth-and-access.md](./auth-and-access.md), [local-backend.md](../../../tools/local-backend/docs/local-backend.md), and [compositions.md](./compositions.md) - sessions and capabilities, endpoints and catalogue filtering, and composition authoring access.
