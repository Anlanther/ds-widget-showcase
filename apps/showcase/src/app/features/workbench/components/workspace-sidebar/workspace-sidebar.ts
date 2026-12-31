import {
    Component,
    computed,
    input,
    model,
    output,
    signal,
    viewChild,
} from "@angular/core";
import { DsButton, DsIconButton } from "@design-system/ui";
import { DsToggle } from "@design-system/forms";
import { DsNavList } from "@design-system/navigation";
import type { DsNavItem } from "@design-system/navigation";
import {
    WORKSPACE_SIDEBAR_DEFAULT_WIDTH,
    WORKSPACE_SIDEBAR_KEYBOARD_STEP,
    WORKSPACE_SIDEBAR_MAX_WIDTH,
    WORKSPACE_SIDEBAR_MIN_WIDTH,
    clampWorkspaceSidebarWidth,
} from "../../constants/workspace-sidebar.constants";
import type { AppChannelSelection } from "@interop/interop";
import type { AccessDecision } from "../../../../core/state/access.model";
import type { WorkspaceConfig } from "../../models/workbench.model";
import { ChannelSelector } from "../channel-selector/channel-selector";

interface SidebarResize {
    readonly pointerId: number;
    readonly startX: number;
    readonly startWidth: number;
}

@Component({
    selector: "app-workspace-sidebar",
    imports: [ChannelSelector, DsButton, DsIconButton, DsNavList, DsToggle],
    templateUrl: "./workspace-sidebar.html",
    styleUrl: "./workspace-sidebar.scss",
    host: {
        "[class.workspace-sidebar-host--collapsed]": "collapsed()",
        "[class.workspace-sidebar-host--resizing]": "resizing()",
        "[class.workspace-sidebar-host--drawer]": "drawer()",
        "[style.--workspace-sidebar-width]":
            "collapsed() ? null : width() + 'px'",
        "[attr.data-collapsed]": "collapsed() ? 'true' : null",
    },
})
export class WorkspaceSidebar {
    private resize: SidebarResize | undefined;
    private readonly navList = viewChild(DsNavList);

    readonly workspaces = input.required<readonly WorkspaceConfig[]>();
    readonly activeWorkspace = input.required<WorkspaceConfig>();
    readonly collapsed = model(false);
    readonly width = model(WORKSPACE_SIDEBAR_DEFAULT_WIDTH);
    readonly showCollapse = input(true);
    readonly drawer = input(false);
    readonly canManageWidgets = input(false);
    readonly canManageWorkspaces = input(false);
    readonly canManageAccess = input(false);
    readonly canSwitchAppChannel = input(false);
    readonly channel = input.required<AppChannelSelection>();
    readonly widgetMenuOpen = input(false);
    readonly scrollLayout = input(false);
    readonly layoutSaving = input(false);
    readonly workspaceAccess = input<Readonly<Record<string, AccessDecision>>>(
        {},
    );

    readonly workspaceSelect = output<WorkspaceConfig>();
    readonly widgetMenuToggle = output<void>();
    readonly scrollLayoutChange = output<boolean>();
    readonly addWorkspace = output<void>();
    readonly editWorkspace = output<void>();
    readonly workspaceAccessRequested = output<void>();
    readonly deleteWorkspace = output<void>();
    readonly channelSelect = output<AppChannelSelection>();

    protected readonly minWidth = WORKSPACE_SIDEBAR_MIN_WIDTH;
    protected readonly maxWidth = WORKSPACE_SIDEBAR_MAX_WIDTH;
    protected readonly resizing = signal(false, {
        debugName: "workspaceSidebar.resizing",
    });
    protected readonly showActions = computed(
        () =>
            this.canManageWidgets() ||
            this.canManageWorkspaces() ||
            this.canManageAccess(),
        { debugName: "workspaceSidebar.showActions" },
    );
    protected readonly canDeleteWorkspace = computed(
        () => this.canManageWorkspaces() && this.workspaces().length > 1,
        { debugName: "workspaceSidebar.canDeleteWorkspace" },
    );
    protected readonly hint = computed(
        () =>
            this.canManageWorkspaces()
                ? "Let widgets extend below the workspace and scroll."
                : "Only workspace admins can change the workspace layout.",
        { debugName: "workspaceSidebar.layoutHint" },
    );
    protected readonly navItems = computed<readonly DsNavItem[]>(
        () =>
            this.workspaces().map((workspace) => {
                const decision = this.workspaceAccess()[workspace.id];
                const locked = decision?.level === "locked";
                const hidden = decision?.level === "hidden";
                const readOnly = decision?.level === "readOnly";
                return {
                    id: workspace.id,
                    label: workspace.label,
                    icon: workspace.icon,
                    description: locked
                        ? (decision?.reason ?? workspace.description)
                        : workspace.description,
                    badge:
                        workspace.badge ??
                        (locked
                            ? "Locked"
                            : readOnly
                              ? "Read-only"
                              : undefined),
                    badgeVariant:
                        workspace.badgeVariant ??
                        (locked ? "warning" : readOnly ? "outline" : undefined),
                    ariaLabel: locked
                        ? `${workspace.label} is locked`
                        : workspace.label,
                    disabled: locked || hidden,
                    testId: `wsidebar-nav-${workspace.id.split(":").pop() ?? workspace.id}`,
                };
            }),
        { debugName: "workspaceSidebar.navItems" },
    );

    protected toggleCollapsed(): void {
        this.collapsed.update((collapsed) => !collapsed);
        if (this.collapsed()) {
            this.resize = undefined;
            this.resizing.set(false);
        }
    }

    protected onNavSelect(item: DsNavItem): void {
        const workspace = this.workspaces().find(
            (candidate) => candidate.id === item.id,
        );
        if (!workspace) {
            return;
        }
        const activeId = this.activeWorkspace().id;
        this.workspaceSelect.emit(workspace);
        const list = this.navList();
        if (list && list.activeId() !== activeId) {
            list.activeId.set(activeId);
        }
    }

    protected onWidgetMenuToggle(): void {
        if (!this.canManageWidgets()) {
            return;
        }
        this.widgetMenuToggle.emit();
    }

    protected onScrollLayoutChange(scrollLayout: boolean): void {
        if (!this.canManageWorkspaces() || this.layoutSaving()) {
            return;
        }
        this.scrollLayoutChange.emit(scrollLayout);
    }

    protected onScrollLayoutToggle(): void {
        this.onScrollLayoutChange(!this.scrollLayout());
    }

    protected onAddWorkspace(): void {
        if (!this.canManageWorkspaces()) {
            return;
        }
        this.addWorkspace.emit();
    }

    protected onEditWorkspace(): void {
        if (!this.canManageWorkspaces()) {
            return;
        }
        this.editWorkspace.emit();
    }

    protected onWorkspaceAccessRequested(): void {
        if (!this.canManageAccess()) {
            return;
        }
        this.workspaceAccessRequested.emit();
    }

    protected onDeleteWorkspace(): void {
        if (!this.canDeleteWorkspace()) {
            return;
        }
        this.deleteWorkspace.emit();
    }

    protected onResizeStart(event: PointerEvent): void {
        if (event.button !== 0 || !event.isPrimary || this.collapsed()) {
            return;
        }
        const handle = event.currentTarget;
        if (!(handle instanceof HTMLElement)) {
            return;
        }
        event.preventDefault();
        handle.focus({ preventScroll: true });
        handle.setPointerCapture(event.pointerId);
        this.resize = {
            pointerId: event.pointerId,
            startX: event.clientX,
            startWidth: this.width(),
        };
        this.resizing.set(true);
    }

    protected onResizeMove(event: PointerEvent): void {
        const resize = this.resize;
        if (!resize || resize.pointerId !== event.pointerId) {
            return;
        }
        this.setWidth(resize.startWidth + event.clientX - resize.startX);
    }

    protected onResizeEnd(event: PointerEvent): void {
        const resize = this.resize;
        if (!resize || resize.pointerId !== event.pointerId) {
            return;
        }
        const handle = event.currentTarget;
        if (
            handle instanceof HTMLElement &&
            handle.hasPointerCapture(event.pointerId)
        ) {
            handle.releasePointerCapture(event.pointerId);
        }
        this.resize = undefined;
        this.resizing.set(false);
    }

    protected onResizeKeydown(event: KeyboardEvent): void {
        const step = event.shiftKey
            ? WORKSPACE_SIDEBAR_KEYBOARD_STEP * 3
            : WORKSPACE_SIDEBAR_KEYBOARD_STEP;
        switch (event.key) {
            case "ArrowLeft":
                this.setWidth(this.width() - step);
                break;
            case "ArrowRight":
                this.setWidth(this.width() + step);
                break;
            case "Home":
                this.setWidth(WORKSPACE_SIDEBAR_MIN_WIDTH);
                break;
            case "End":
                this.setWidth(WORKSPACE_SIDEBAR_MAX_WIDTH);
                break;
            default:
                return;
        }
        event.preventDefault();
    }

    private setWidth(value: number): void {
        const next = clampWorkspaceSidebarWidth(value);
        if (next !== this.width()) {
            this.width.set(next);
        }
    }
}
