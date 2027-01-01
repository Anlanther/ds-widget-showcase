import {
    Component,
    computed,
    inject,
    input,
    linkedSignal,
    signal,
} from "@angular/core";
import { DsSnackbarService } from "@design-system/overlays";
import {
    DsBanner,
    DsIconTile,
    DsMediaQueryService,
    dsBreakpointDownQuery,
} from "@design-system/ui";
import { appChannelSelectionLabel } from "@interop/interop";
import type { AppChannelSelection } from "@interop/interop";
import type { AccessDecision } from "../../core/state/access.model";
import { AccessEditorDialog } from "../access/components/access-editor-dialog/access-editor-dialog";
import { SharedStateService } from "@shared-state/shared-state";
import type { WidgetAction } from "@shared-state/shared-state";
import { WidgetCatalog } from "../../core/federation/widget-catalog";
import { AccessService } from "../../core/state/access.service";
import { appIdForTabId } from "../../core/state/app-identity";
import { NavigationLockService } from "../../core/state/navigation-lock.service";
import { WidgetStateStore } from "../../core/state/widget-state.store";
import { WidgetEditorDialog } from "./components/widget-editor-dialog/widget-editor-dialog";
import { WidgetMenu } from "./components/widget-menu/widget-menu";
import { WorkspaceCompactBar } from "./components/workspace-compact-bar/workspace-compact-bar";
import { WorkspaceDeleteDialog } from "./components/workspace-delete-dialog/workspace-delete-dialog";
import { WorkspaceDrawer } from "./components/workspace-drawer/workspace-drawer";
import { WorkspaceEditorDialog } from "./components/workspace-editor-dialog/workspace-editor-dialog";
import { WorkspaceGrid } from "./components/workspace-grid/workspace-grid";
import { WorkspaceSidebar } from "./components/workspace-sidebar/workspace-sidebar";
import type {
    TabConfig,
    WidgetEditorValue,
    WorkspaceConfig,
    WorkspaceMetadata,
    WorkspaceWidget,
} from "./models/workbench.model";
import { AppCatalogStore } from "../apps/state/app-catalog/app-catalog.store";
import { DEFAULT_WORKSPACE_LAYOUT_MODE } from "../apps/models/catalog-app.model";
import { AppChannelStore } from "./state/app-channel/app-channel.store";
import { WidgetPlacementDragStore } from "./state/widget-placement-drag/widget-placement-drag.store";
import { WorkspaceSelectionStore } from "./state/workspace-selection/workspace-selection.store";
import { WorkspaceSidebarStore } from "./state/workspace-sidebar/workspace-sidebar.store";
import { WorkbenchStore } from "./state/workbench/workbench.store";

@Component({
    selector: "app-workspace-page",
    imports: [
        DsBanner,
        DsIconTile,
        AccessEditorDialog,
        WidgetEditorDialog,
        WidgetMenu,
        WorkspaceCompactBar,
        WorkspaceDeleteDialog,
        WorkspaceDrawer,
        WorkspaceEditorDialog,
        WorkspaceGrid,
        WorkspaceSidebar,
    ],
    templateUrl: "./workspace-page.html",
    styleUrl: "./workspace-page.scss",
    providers: [WidgetPlacementDragStore],
})
export class WorkspacePage {
    private readonly state = inject(SharedStateService);
    private readonly store = inject(WorkbenchStore);
    private readonly appCatalog = inject(AppCatalogStore);
    private readonly workspaceSelection = inject(WorkspaceSelectionStore);
    private readonly navigationLock = inject(NavigationLockService);
    private readonly access = inject(AccessService);
    private readonly channelStore = inject(AppChannelStore);
    private readonly widgetStateStore = inject(WidgetStateStore);
    private readonly mediaQueries = inject(DsMediaQueryService);
    private readonly widgetCatalog = inject(WidgetCatalog);
    private readonly snackbar = inject(DsSnackbarService);

    protected readonly sidebar = inject(WorkspaceSidebarStore);
    protected readonly widgetDrag = inject(WidgetPlacementDragStore);

    readonly tab = input.required<TabConfig>();
    readonly visible = input(true);

    protected readonly compact = this.mediaQueries.matches(
        dsBreakpointDownQuery("lg"),
    );
    protected readonly appId = computed(() => appIdForTabId(this.tab().id), {
        debugName: "workspacePage.appId",
    });
    protected readonly workspaces = computed<readonly WorkspaceConfig[]>(
        () => this.tab().workspaces,
        { debugName: "workspacePage.workspaces" },
    );
    protected readonly workspaceAccess = computed<
        Readonly<Record<string, AccessDecision>>
    >(
        () => {
            const appId = this.appId();
            const access: Record<string, AccessDecision> = {};
            for (const workspace of this.workspaces()) {
                access[workspace.id] = this.access.workspaceDecision(
                    appId,
                    workspace.id,
                );
            }
            return access;
        },
        { debugName: "workspacePage.workspaceAccess" },
    );
    protected readonly accessibleWorkspaces = computed<
        readonly WorkspaceConfig[]
    >(
        () =>
            this.workspaces().filter((workspace) => {
                const level = this.workspaceAccess()[workspace.id]?.level;
                return level !== "hidden" && level !== "locked";
            }),
        { debugName: "workspacePage.accessibleWorkspaces" },
    );
    protected readonly activeWorkspace = computed<WorkspaceConfig | undefined>(
        () => {
            const workspaces = this.accessibleWorkspaces();
            const selectedId = this.workspaceSelection.selectedWorkspaceId(
                this.tab().id,
            );
            return (
                workspaces.find((workspace) => workspace.id === selectedId) ??
                workspaces[0]
            );
        },
        { debugName: "workspacePage.activeWorkspace" },
    );
    protected readonly appChannel = this.channelStore.selectChannel(this.appId);
    protected readonly canManageWidgets = this.access.canManageWidgets;
    protected readonly canManageWorkspaces = this.access.canManageWorkspaces;
    protected readonly canManageAccess = this.access.canManageAccess;
    protected readonly canSwitchAppChannel = this.access.canSwitchAppChannel;
    protected readonly catalogSaveError = this.appCatalog.saveError;
    protected readonly catalogSaving = this.appCatalog.saving;
    protected readonly widgetCatalogLoading = this.widgetCatalog.loading;

    protected readonly widgetMenuOpen = signal(false, {
        debugName: "workspacePage.widgetMenuOpen",
    });
    protected readonly drawerOpen = linkedSignal<boolean, boolean>({
        source: this.compact,
        computation: (compact, previous) =>
            compact ? (previous?.value ?? false) : false,
        debugName: "workspacePage.drawerOpen",
    });
    protected readonly editingWidget = signal<WorkspaceWidget | undefined>(
        undefined,
        { debugName: "workspacePage.editingWidget" },
    );
    protected readonly workspaceEditorOpen = signal(false, {
        debugName: "workspacePage.workspaceEditorOpen",
    });
    protected readonly accessWorkspaceKey = signal<string | undefined>(
        undefined,
        {
            debugName: "workspacePage.accessWorkspaceKey",
        },
    );
    protected readonly editingWorkspace = signal<WorkspaceConfig | undefined>(
        undefined,
        { debugName: "workspacePage.editingWorkspace" },
    );
    protected readonly deletingWorkspace = signal(
        undefined as WorkspaceConfig | undefined,
        { debugName: "workspacePage.deletingWorkspace" },
    );

    protected onWorkspaceSelect(workspace: WorkspaceConfig): void {
        const decision = this.workspaceAccess()[workspace.id];
        if (decision?.level === "hidden" || decision?.level === "locked") {
            this.showNotice(
                decision.reason ?? `${workspace.label} workspace is locked`,
            );
            return;
        }
        if (this.activeWorkspace()?.id === workspace.id) {
            this.drawerOpen.set(false);
            return;
        }
        if (this.navigationLock.locked()) {
            this.navigationLock.showBlockedFeedback();
            return;
        }
        this.workspaceSelection.selectWorkspace(this.tab().id, workspace.id);
        this.widgetMenuOpen.set(false);
        this.drawerOpen.set(false);
        this.showNotice(
            decision?.level === "readOnly"
                ? `${workspace.label} workspace opened in read-only mode`
                : `${workspace.label} workspace opened`,
        );
    }

    protected onChannelSelect(selection: AppChannelSelection): void {
        if (!this.channelStore.setAppChannel(this.appId(), selection)) {
            return;
        }
        this.showNotice(
            selection.kind === "private"
                ? "Using the private channel for this workspace"
                : `${appChannelSelectionLabel(selection)} channel joined`,
        );
    }

    protected toggleWidgetMenu(): void {
        if (!this.canManageWidgets()) {
            return;
        }
        const workspace = this.activeWorkspace();
        if (
            !workspace ||
            this.workspaceAccess()[workspace.id]?.level !== "visible"
        ) {
            return;
        }
        this.drawerOpen.set(false);
        this.widgetMenuOpen.update((open) => !open);
    }

    protected openWorkspaceEditor(workspace?: WorkspaceConfig): void {
        if (!this.canManageWorkspaces()) {
            return;
        }
        this.drawerOpen.set(false);
        this.editingWorkspace.set(workspace);
        this.workspaceEditorOpen.set(true);
    }

    protected openWorkspaceAccessEditor(): void {
        if (!this.canManageAccess()) {
            return;
        }
        const workspace = this.activeWorkspace();
        if (!workspace) {
            return;
        }
        this.drawerOpen.set(false);
        this.accessWorkspaceKey.set(workspace.key);
    }

    protected onAccessEditorOpenChange(open: boolean): void {
        if (!open) {
            this.accessWorkspaceKey.set(undefined);
        }
    }

    protected onWorkspaceEditorOpenChange(open: boolean): void {
        if (!open) {
            this.closeWorkspaceEditor();
        }
    }

    protected onWorkspaceSaved(metadata: WorkspaceMetadata): void {
        const editing = this.editingWorkspace();
        this.closeWorkspaceEditor();
        if (!this.canManageWorkspaces()) {
            return;
        }
        const appId = this.appId();
        if (editing) {
            this.appCatalog.updateWorkspace(appId, editing.key, {
                ...metadata,
                layoutMode: editing.layoutMode,
            });
            this.showNotice(`Updated ${metadata.label} workspace`);
            return;
        }
        this.appCatalog.createWorkspace(appId, {
            ...metadata,
            layoutMode: DEFAULT_WORKSPACE_LAYOUT_MODE,
        });
        this.showNotice(`Added ${metadata.label} workspace`);
    }

    protected onScrollLayoutChange(scrollLayout: boolean): void {
        const workspace = this.activeWorkspace();
        if (!workspace || !this.canManageWorkspaces()) {
            return;
        }
        const layoutMode = scrollLayout ? "scroll" : "fit";
        if (workspace.layoutMode === layoutMode) {
            return;
        }
        this.appCatalog.updateWorkspace(this.appId(), workspace.key, {
            label: workspace.label,
            icon: workspace.icon,
            description: workspace.description,
            layoutMode,
            ...(workspace.badge
                ? {
                      badge: workspace.badge,
                      badgeVariant: workspace.badgeVariant,
                  }
                : {}),
        });
        this.showNotice(
            scrollLayout
                ? `Enabled scrolling layout for ${workspace.label}`
                : `Disabled scrolling layout for ${workspace.label}`,
        );
    }

    protected requestDeleteWorkspace(workspace: WorkspaceConfig): void {
        if (!this.canManageWorkspaces() || this.workspaces().length <= 1) {
            return;
        }
        this.deletingWorkspace.set(workspace);
    }

    protected confirmDeleteWorkspace(): void {
        const workspace = this.deletingWorkspace();
        this.deletingWorkspace.set(undefined);
        if (!workspace || !this.canManageWorkspaces()) {
            return;
        }
        this.appCatalog.deleteWorkspace(this.appId(), workspace.key);
        this.showNotice(`Deleted ${workspace.label} workspace`);
    }

    protected onWidgetAction(action: WidgetAction): void {
        if (action.type === "notify") {
            this.showNotice(action.message);
        }
    }

    protected showNotice(message: string): void {
        if (!this.visible()) {
            return;
        }
        this.snackbar.show(message);
    }

    protected openEditWidget(widget: WorkspaceWidget): void {
        if (!this.canManageWidgets()) {
            return;
        }
        this.editingWidget.set(widget);
    }

    protected onWidgetEditorOpenChange(open: boolean): void {
        if (!open) {
            this.editingWidget.set(undefined);
        }
    }

    protected onWidgetEditorSaved(value: WidgetEditorValue): void {
        const editing = this.editingWidget();
        const workspace = this.activeWorkspace();
        this.editingWidget.set(undefined);
        if (!editing || !workspace || !this.canManageWidgets()) {
            return;
        }
        if (
            this.store.updateWidget(workspace.id, editing.metadata.uuid, value)
        ) {
            this.showNotice(`Updated ${value.metadata.name}`);
        }
    }

    protected onRemoveWidget(widget: WorkspaceWidget): void {
        const workspace = this.activeWorkspace();
        if (!workspace || !this.canManageWidgets()) {
            return;
        }
        const removed = this.store.removeWidget(
            workspace.id,
            widget.metadata.uuid,
        );
        if (!removed) {
            return;
        }
        this.state.clearWidgetState({
            widgetId: widget.metadata.uuid,
            workspaceId: workspace.id,
        });
        this.widgetStateStore.removeWidget({
            appId: this.appId(),
            workspaceId: workspace.id,
            widgetId: widget.metadata.uuid,
        });
        this.showNotice(`Removed ${widget.metadata.name}`);
    }

    private closeWorkspaceEditor(): void {
        this.workspaceEditorOpen.set(false);
        this.editingWorkspace.set(undefined);
    }
}
