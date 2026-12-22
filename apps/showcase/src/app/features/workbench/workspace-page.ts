import {
    Component,
    computed,
    effect,
    inject,
    input,
    model,
    signal,
} from "@angular/core";
import {
    DsBadge,
    DsIcon,
    DsIconButton,
    DsMediaQueryService,
    dsBreakpointDownQuery,
} from "@design-system/ui";
import { DsSidenav, DsSidenavContainer } from "@design-system/layout";
import { appChannelSelectionLabel } from "@interop/interop";
import type { AppChannelSelection } from "@interop/interop";
import { SharedStateService } from "@shared-state/shared-state";
import type { WidgetAction, WidgetMetadata } from "@shared-state/shared-state";
import { WidgetCatalog } from "../../core/federation/widget-catalog";
import { appIdForTabId } from "../../core/state/access.model";
import { AccessService } from "../../core/state/access.service";
import { WidgetStateStore } from "../../core/state/widget-state.store";
import { NavigationLockService } from "../../core/state/navigation-lock.service";
import { WidgetEditorDialog } from "./components/widget-editor-dialog/widget-editor-dialog";
import { WidgetMenu } from "./components/widget-menu/widget-menu";
import { WorkspaceEditorDialog } from "./components/workspace-editor-dialog/workspace-editor-dialog";
import { WorkspaceSidebar } from "./components/workspace-sidebar/workspace-sidebar";
import { WorkspaceGrid } from "./components/workspace-grid/workspace-grid";
import type { WidgetMenuWidget } from "./models/widget-menu.model";
import type {
    TabConfig,
    WidgetEditorValue,
    WorkspaceConfig,
    WorkspaceMetadata,
    WorkspaceWidget,
} from "./models/workbench.model";
import { AppChannelStore } from "./state/app-channel/app-channel.store";
import { WorkspaceMetadataStore } from "./state/workspace-metadata/workspace-metadata.store";
import { WorkspaceSelectionStore } from "./state/workspace-selection/workspace-selection.store";
import { WorkspaceSidebarStore } from "./state/workspace-sidebar/workspace-sidebar.store";
import { WorkbenchStore } from "./state/workbench/workbench.store";

@Component({
    selector: "app-workspace-page",
    imports: [
        DsBadge,
        DsIcon,
        DsIconButton,
        DsSidenav,
        DsSidenavContainer,
        WorkspaceSidebar,
        WorkspaceGrid,
        WidgetEditorDialog,
        WorkspaceEditorDialog,
        WidgetMenu,
    ],
    templateUrl: "./workspace-page.html",
    styleUrl: "./workspace-page.scss",
})
export class WorkspacePage {
    private readonly state = inject(SharedStateService);
    private readonly store = inject(WorkbenchStore);
    private readonly metadataStore = inject(WorkspaceMetadataStore);
    private readonly sidebar = inject(WorkspaceSidebarStore);
    private readonly workspaceSelection = inject(WorkspaceSelectionStore);
    private readonly navigationLock = inject(NavigationLockService);
    private readonly catalog = inject(WidgetCatalog);
    private readonly access = inject(AccessService);
    private readonly channelStore = inject(AppChannelStore);
    private readonly widgetStateStore = inject(WidgetStateStore);
    private readonly mediaQueries = inject(DsMediaQueryService);

    readonly tab = input.required<TabConfig>();
    readonly visible = input(true);
    readonly notice = model<string>("");

    protected readonly editorOpen = signal(false, {
        debugName: "workspacePage.editorOpen",
    });
    protected readonly workspaceEditorOpen = signal(false, {
        debugName: "workspacePage.workspaceEditorOpen",
    });
    protected readonly widgetMenuOpen = signal(false, {
        debugName: "workspacePage.widgetMenuOpen",
    });
    protected readonly drawerOpen = signal(false, {
        debugName: "workspacePage.drawerOpen",
    });
    protected readonly compact = this.mediaQueries.matches(
        dsBreakpointDownQuery("lg"),
    );
    protected readonly editingWidget = signal<WorkspaceWidget | undefined>(
        undefined,
        { debugName: "workspacePage.editingWidget" },
    );

    protected readonly workspaces = computed<readonly WorkspaceConfig[]>(
        () => {
            const metadata = this.metadataStore.workspaceMetadata();
            return this.tab().workspaces.map((workspace) => {
                const override = metadata.get(workspace.id);
                if (!override) {
                    return workspace;
                }
                return {
                    ...workspace,
                    label: override.label,
                    icon: override.icon,
                    description: override.description,
                    badge: override.badge,
                    badgeVariant: override.badgeVariant,
                };
            });
        },
        { debugName: "workspacePage.workspaces" },
    );
    protected readonly activeWorkspace = computed<WorkspaceConfig | undefined>(
        () => {
            const workspaces = this.workspaces();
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
    protected readonly sidebarCollapsed = this.sidebar.collapsed;
    protected readonly sidebarWidth = this.sidebar.width;
    protected readonly canManageWidgets = this.access.canManageWidgets;
    protected readonly canEditWorkspaceMetadata =
        this.access.canEditWorkspaceMetadata;
    protected readonly canSwitchAppChannel = this.access.canSwitchAppChannel;
    private readonly activeWorkspaceId = computed(
        () => this.activeWorkspace()?.id ?? "",
        { debugName: "workspacePage.activeWorkspaceId" },
    );
    protected readonly appId = computed(() => appIdForTabId(this.tab().id), {
        debugName: "workspacePage.appId",
    });
    protected readonly appChannel = this.channelStore.selectChannel(this.appId);
    private readonly activeWorkspaceWidgets = this.store.selectWorkspaceWidgets(
        this.activeWorkspaceId,
    );
    protected readonly widgetMenuWidgets = computed<
        readonly WidgetMenuWidget[]
    >(
        () =>
            this.catalog.definitions().flatMap((metadata) => {
                const access = this.access.widgetDecision(
                    this.appId(),
                    this.activeWorkspaceId(),
                    metadata.type,
                );
                return access.level === "hidden" ? [] : [{ metadata, access }];
            }),
        { debugName: "workspacePage.widgetMenuWidgets" },
    );
    protected readonly widgetCatalogLoading = this.catalog.loading;
    protected readonly widgetCatalogHasError = this.catalog.hasError;
    protected readonly widgetCatalogFailedRemotes = this.catalog.failures;
    protected readonly placedWidgetCounts = computed<
        Readonly<Record<string, number>>
    >(
        () => {
            const counts: Record<string, number> = {};
            for (const widget of this.activeWorkspaceWidgets()) {
                counts[widget.type] = (counts[widget.type] ?? 0) + 1;
            }
            return counts;
        },
        { debugName: "workspacePage.placedWidgetCounts" },
    );

    constructor() {
        effect(() => {
            if (!this.compact()) {
                this.drawerOpen.set(false);
            }
        });
    }

    protected openDrawer(): void {
        this.drawerOpen.set(true);
    }

    protected closeDrawer(): void {
        this.drawerOpen.set(false);
    }

    protected onDrawerOpenChange(open: boolean): void {
        this.drawerOpen.set(open);
    }

    protected onWorkspaceSelect(workspace: WorkspaceConfig): void {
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
        this.notice.set(`${workspace.label} workspace opened`);
    }

    protected onSidebarCollapsedChange(collapsed: boolean): void {
        this.sidebar.setCollapsed(collapsed);
    }

    protected onChannelSelect(selection: AppChannelSelection): void {
        if (!this.channelStore.setAppChannel(this.appId(), selection)) {
            return;
        }
        this.notice.set(
            selection.kind === "private"
                ? "Using the private channel for this app"
                : `${appChannelSelectionLabel(selection)} channel joined`,
        );
    }

    protected onSidebarWidthChange(width: number): void {
        this.sidebar.setWidth(width);
    }

    protected toggleWidgetMenu(): void {
        if (!this.canManageWidgets()) {
            return;
        }
        this.drawerOpen.set(false);
        this.widgetMenuOpen.update((open) => !open);
    }

    protected closeWidgetMenu(): void {
        this.widgetMenuOpen.set(false);
    }

    protected openWorkspaceEditor(): void {
        if (!this.canEditWorkspaceMetadata()) {
            return;
        }
        this.drawerOpen.set(false);
        this.workspaceEditorOpen.set(true);
    }

    protected onWorkspaceEditorOpenChange(open: boolean): void {
        this.workspaceEditorOpen.set(open);
    }

    protected onWorkspaceSaved(metadata: WorkspaceMetadata): void {
        const workspace = this.activeWorkspace();
        if (!workspace) {
            this.workspaceEditorOpen.set(false);
            return;
        }
        const updated = this.metadataStore.updateWorkspaceMetadata(
            workspace.id,
            metadata,
        );
        if (updated) {
            this.notice.set(`Updated ${updated.label} workspace`);
        }
        this.workspaceEditorOpen.set(false);
    }

    protected onWidgetAction(action: WidgetAction): void {
        switch (action.type) {
            case "notify":
                this.notice.set(action.message);
                break;
        }
    }

    protected openAddWidget(): void {
        if (!this.canManageWidgets()) {
            return;
        }
        this.editingWidget.set(undefined);
        this.editorOpen.set(true);
    }

    protected onMenuAddWidget(definition: WidgetMetadata): void {
        if (!this.canManageWidgets()) {
            return;
        }
        const workspace = this.activeWorkspace();
        if (!workspace) {
            return;
        }
        const created = this.store.addWidgetFromDefinition(
            workspace.id,
            definition,
        );
        if (!created) {
            return;
        }
        this.notice.set(`Added ${created.metadata.name} to ${workspace.label}`);
    }

    protected setNotice(message: string): void {
        this.notice.set(message);
    }

    protected onWidgetCatalogRetry(): void {
        this.catalog.reload();
    }

    protected openEditWidget(widget: WorkspaceWidget): void {
        if (!this.canManageWidgets()) {
            return;
        }
        this.editingWidget.set(widget);
        this.editorOpen.set(true);
    }

    protected onEditorOpenChange(open: boolean): void {
        this.editorOpen.set(open);
        if (!open) {
            this.editingWidget.set(undefined);
        }
    }

    protected onEditorSaved(value: WidgetEditorValue): void {
        if (!this.canManageWidgets()) {
            this.closeEditor();
            return;
        }
        const workspace = this.activeWorkspace();
        if (!workspace) {
            this.closeEditor();
            return;
        }
        const editing = this.editingWidget();
        if (editing) {
            this.store.updateWidget(workspace.id, editing.metadata.uuid, value);
            this.notice.set(`Updated ${value.metadata.name}`);
        } else {
            const created = this.store.addWidget(workspace.id, value);
            if (created) {
                this.notice.set(
                    `Added ${created.metadata.name} to ${workspace.label}`,
                );
            }
        }
        this.closeEditor();
    }

    protected onRemoveWidget(widget: WorkspaceWidget): void {
        if (!this.canManageWidgets()) {
            return;
        }
        const workspace = this.activeWorkspace();
        if (!workspace) {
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
        this.notice.set(`Removed ${widget.metadata.name}`);
    }

    private closeEditor(): void {
        this.editorOpen.set(false);
        this.editingWidget.set(undefined);
    }
}
