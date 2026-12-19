import {
    Component,
    computed,
    inject,
    input,
    linkedSignal,
    model,
    signal,
} from "@angular/core";
import { DsBadge, DsButton } from "@design-system/ui";
import { DsNavItem, DsNavList } from "@design-system/navigation";
import { SharedStateService } from "@shared-state/shared-state";
import type { WidgetAction, WidgetMetadata } from "@shared-state/shared-state";
import { WidgetCatalog } from "../../core/federation/widget-catalog";
import { appIdForTabId } from "../../core/state/access.model";
import { AccessService } from "../../core/state/access.service";
import { WidgetEditorDialog } from "./components/widget-editor-dialog/widget-editor-dialog";
import { WidgetMenu } from "./components/widget-menu/widget-menu";
import { WorkspaceGrid } from "./components/workspace-grid/workspace-grid";
import type { WidgetMenuWidget } from "./models/widget-menu.model";
import type {
    TabConfig,
    WidgetEditorValue,
    WorkspaceConfig,
    WorkspaceWidget,
} from "./models/workbench.model";
import { WorkbenchStore } from "./state/workbench.store";

@Component({
    selector: "app-workspace-page",
    imports: [
        DsBadge,
        DsButton,
        DsNavList,
        WorkspaceGrid,
        WidgetEditorDialog,
        WidgetMenu,
    ],
    templateUrl: "./workspace-page.html",
    styleUrl: "./workspace-page.scss",
})
export class WorkspacePage {
    private readonly state = inject(SharedStateService);
    private readonly store = inject(WorkbenchStore);
    private readonly catalog = inject(WidgetCatalog);
    private readonly access = inject(AccessService);

    readonly tab = input.required<TabConfig>();
    readonly notice = model<string>("");

    protected readonly editorOpen = signal(false, {
        debugName: "workspacePage.editorOpen",
    });
    protected readonly editingWidget = signal<WorkspaceWidget | undefined>(
        undefined,
        { debugName: "workspacePage.editingWidget" },
    );
    protected readonly selectedWorkspaceId = linkedSignal<
        TabConfig,
        string | null
    >({
        source: this.tab,
        computation: () => null,
        debugName: "workspacePage.selectedWorkspaceId",
    });
    protected readonly activeWorkspace = computed<WorkspaceConfig | undefined>(
        () => {
            const tab = this.tab();
            return (
                tab.workspaces.find(
                    (workspace) => workspace.id === this.selectedWorkspaceId(),
                ) ?? tab.workspaces[0]
            );
        },
        { debugName: "workspacePage.activeWorkspace" },
    );
    protected readonly workspaceItems = computed<readonly DsNavItem[]>(
        () =>
            this.tab().workspaces.map((workspace) => ({
                id: workspace.id,
                label: workspace.label,
                icon: workspace.icon,
                badge: workspace.badge,
                badgeVariant: workspace.badgeVariant,
            })),
        { debugName: "workspacePage.workspaceItems" },
    );
    private readonly activeWorkspaceId = computed(
        () => this.activeWorkspace()?.id ?? "",
        { debugName: "workspacePage.activeWorkspaceId" },
    );
    protected readonly appId = computed(() => appIdForTabId(this.tab().id), {
        debugName: "workspacePage.appId",
    });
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

    protected onWorkspaceSelect(item: DsNavItem): void {
        this.selectedWorkspaceId.set(item.id);
        this.notice.set(`${item.label} workspace opened`);
    }

    protected onWidgetAction(action: WidgetAction): void {
        switch (action.type) {
            case "notify":
                this.notice.set(action.message);
                break;
        }
    }

    protected openAddWidget(): void {
        this.editingWidget.set(undefined);
        this.editorOpen.set(true);
    }

    protected onMenuAddWidget(definition: WidgetMetadata): void {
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
        this.notice.set(`Removed ${widget.metadata.name}`);
    }

    private closeEditor(): void {
        this.editorOpen.set(false);
        this.editingWidget.set(undefined);
    }
}
