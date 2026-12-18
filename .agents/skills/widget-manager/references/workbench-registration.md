# Workbench Registration

Use this when wiring a widget into the showcase workbench.

1. Add the kind to `WidgetKind` in `apps/showcase/src/app/features/workbench/workbench.data.ts`.
2. Add widget configs to the relevant workspace entries in `WORKSPACE_TABS`, including `preset` when the widget reads preset data.
3. Import the widget in `apps/showcase/src/app/features/workbench/workbench.ts` from `@widgets/<widget-name>` and add it to the component `imports`.
4. Add a matching `@case ('<kind>')` block in `apps/showcase/src/app/features/workbench/workbench.html` passing title, subtitle, icon, iconTone, badge, badgeVariant, and preset where supported.
5. Remove unused imports and cases.
