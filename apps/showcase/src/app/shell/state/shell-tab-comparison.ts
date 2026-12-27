import type { ShellTab } from "../models/shell-tab.model";

export function sameWorkspaces(
    first: ShellTab["workspaces"],
    second: ShellTab["workspaces"],
): boolean {
    if (first.length !== second.length) {
        return false;
    }
    return first.every((workspace, index) => {
        const other = second[index];
        return (
            other !== undefined &&
            workspace.id === other.id &&
            workspace.key === other.key &&
            workspace.label === other.label &&
            workspace.icon === other.icon &&
            workspace.description === other.description &&
            workspace.layoutMode === other.layoutMode &&
            workspace.badge === other.badge &&
            workspace.badgeVariant === other.badgeVariant &&
            workspace.widgetTypes?.length === other.widgetTypes?.length &&
            (workspace.widgetTypes ?? []).every(
                (widgetType, widgetIndex) =>
                    widgetType === other.widgetTypes?.[widgetIndex],
            )
        );
    });
}

export function sameTab(first: ShellTab, second: ShellTab): boolean {
    return (
        first.id === second.id &&
        first.label === second.label &&
        first.icon === second.icon &&
        first.badge === second.badge &&
        first.badgeVariant === second.badgeVariant &&
        first.slug === second.slug &&
        sameWorkspaces(first.workspaces, second.workspaces)
    );
}
