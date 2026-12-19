# ADR 0017: Separate Showcase Shell and Group Tabs

## Status

Accepted

## Date

2026-12-19

## Scope

- `showcase`
- `@design-system/navigation`

## Context

Showcase hosts three visually indistinguishable page types in one flat `ds-tabs` list: the permanent Apps directory, the permanent My Apps page, and closable workspace tabs such as Overview, Projects, and Team.
Users could not scan where directory pages ended and workspaces began, and `ds-tabs` had no way to express visual separation between tab types.
The showcase component tree also made the structure misleading: `features/workbench/workbench.ts` acted as both the application shell and the workspace page, imported the Apps and My Apps pages from `features/apps`, and owned code such as `WidgetCatalog` that the apps directory also consumed.
Apps and workspaces are peer page types, so nesting apps inside the workbench component obscured ownership and made both features harder to change independently.

## Decision

Give `DsTabItem` an optional `group?: string` field and render a presentation-only divider inside `ds-tabs` between adjacent tabs whose group differs.
Keep one `role="tablist"` so roving tabindex, keyboard navigation, close focus handling, and ARIA selection stay unchanged.
The divider uses semantic design tokens and scales with density like the rest of the tabs.

Assign showcase tabs to three groups: `apps` for the Apps directory, `personal` for My Apps, and `workspaces` for closable workspace tabs.
Extract the application shell into `apps/showcase/src/app/shell/` as `AppShell`.
`AppShell` owns the top `ds-tab-bar`, grouped tab items, tab open and close state, top-bar controls, the shared notice, and widget state seeding.
Keep `features/apps` for the Apps directory and My Apps pages and `features/workbench` for the workspace page and widget grid as peer features under `src/app/features/`.
Turn the old workbench body into `WorkspacePage` in `features/workbench/workspace-page.ts` and pass the active tab and notice between it and the shell.
Move shared remote metadata discovery to `src/app/core/federation/` as `widget-catalog.ts`, its model, and the remote expose constants so both apps and workbench features consume it without cross-feature imports.

## Alternatives considered

- **Keep apps rendered inside the workbench component and only restyle tabs** - rejected because apps and workspaces are peer pages, so the dependency direction and component ownership stayed misleading.
- **Add a tab `variant` or `kind` tied to showcase page names** - rejected because page-type names are app-specific and would leak business concepts into `@design-system/navigation`.
- **Render separate tablists or ARIA group wrappers per tab group** - rejected because it complicates roving tabindex and keyboard navigation across the single primary tab strip without a user-facing need.
- **Add a per-tab `dividerBefore` flag** - rejected because group identity is semantic and lets consumers add or reorder tabs without recalculating neighbour flags.
- **Rename `features/` to `pages/` or split the apps directory and My Apps into separate features** - rejected for now because both pages share app cards and user app state, and the existing feature state convention in the state-management skill expects `features/<feature>/state/`.

## Consequences

- `ds-tabs` consumers can visually segregate arbitrary tab groups by setting `group`, while ungrouped tabs keep their previous appearance.
- Showcase visibly separates Apps, My Apps, and workspace tabs with dividers and keeps apps and workbench as peer features under the shell.
- `WorkspacePage` now owns workspace selection, editor state, and widget actions while `AppShell` owns shell-level navigation and notices.
- Shared federation metadata discovery lives in `core/federation/` and no longer depends on the workbench feature.
- Page switching remains signal-based inside `AppShell`; routing each page type through Angular routes remains a possible follow-up.
- The `workbench` feature name and `WorkbenchStore` stay stable to avoid changing widget contracts and existing ADRs.

## References

- [apps-directory.md](../../apps/showcase/docs/apps-directory.md)
- [workspace-widgets.md](../../apps/showcase/docs/workspace-widgets.md)
- [state-management.md](../../apps/showcase/docs/state-management.md)
- [design-system-components-navigation.md](../../libs/design-system/navigation/docs/design-system-components-navigation.md)
- `libs/design-system/navigation/src/lib/tabs/tabs.ts`
- `apps/showcase/src/app/shell/shell.ts`
- `apps/showcase/src/app/features/workbench/workspace-page.ts`
