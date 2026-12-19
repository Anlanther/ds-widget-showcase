import { Injectable, signal } from "@angular/core";
import {
    WORKSPACE_SIDEBAR_DEFAULT_WIDTH,
    clampWorkspaceSidebarWidth,
} from "../../constants/workspace-sidebar.constants";

/**
 * Route-scoped presentation state for the workspace sidebar.
 * Collapse and width state survives workspace tab switches while the shell is mounted.
 */
@Injectable()
export class WorkspaceSidebarStore {
    private readonly collapsedState = signal(false, {
        debugName: "workspaceSidebar.collapsed",
    });
    private readonly widthState = signal(WORKSPACE_SIDEBAR_DEFAULT_WIDTH, {
        debugName: "workspaceSidebar.width",
    });

    readonly collapsed = this.collapsedState.asReadonly();
    readonly width = this.widthState.asReadonly();

    setCollapsed(collapsed: boolean): void {
        this.collapsedState.set(collapsed);
    }

    toggleCollapsed(): void {
        this.collapsedState.update((collapsed) => !collapsed);
    }

    setWidth(width: number): void {
        const clamped = clampWorkspaceSidebarWidth(width);
        if (clamped !== this.widthState()) {
            this.widthState.set(clamped);
        }
    }
}
