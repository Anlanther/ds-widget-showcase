import { Component, input, model, output } from "@angular/core";
import { DsIconButton } from "@design-system/ui";
import { DsSidenav, DsSidenavContainer } from "@design-system/layout";
import type { AppChannelSelection } from "@interop/interop";
import type { AccessDecision } from "../../../../core/state/access.model";
import type { WorkspaceConfig } from "../../models/workbench.model";
import { WorkspaceSidebar } from "../workspace-sidebar/workspace-sidebar";

@Component({
    selector: "app-workspace-drawer",
    imports: [DsIconButton, DsSidenav, DsSidenavContainer, WorkspaceSidebar],
    templateUrl: "./workspace-drawer.html",
    styleUrl: "./workspace-drawer.scss",
})
export class WorkspaceDrawer {
    readonly open = model(false);
    readonly workspaces = input.required<readonly WorkspaceConfig[]>();
    readonly activeWorkspace = input.required<WorkspaceConfig>();
    readonly canManageWidgets = input(false);
    readonly canManageWorkspaces = input(false);
    readonly canManageAccess = input(false);
    readonly canSwitchAppChannel = input(false);
    readonly channel = input.required<AppChannelSelection>();
    readonly widgetMenuOpen = input(false);
    readonly workspaceAccess = input<Readonly<Record<string, AccessDecision>>>(
        {},
    );

    readonly workspaceSelect = output<WorkspaceConfig>();
    readonly widgetMenuToggle = output<void>();
    readonly addWorkspace = output<void>();
    readonly editWorkspace = output<void>();
    readonly deleteWorkspace = output<void>();
    readonly workspaceAccessRequested = output<void>();
    readonly channelSelect = output<AppChannelSelection>();

    protected onOpenChange(open: boolean): void {
        if (!open) {
            this.open.set(false);
        }
    }
}
