import {
    Component,
    computed,
    inject,
    linkedSignal,
    signal,
} from "@angular/core";
import {
    DS_THEMES,
    DsBadge,
    DsButton,
    DsColorScheme,
    DsDesignSystemService,
    DsIcon,
    DsIconButton,
    isDsThemeId,
} from "@design-system/ui";
import {
    DsNavItem,
    DsNavList,
    DsTabBar,
    DsTabItem,
    DsTabs,
} from "@design-system/navigation";
import { DsMenu, DsMenuItem } from "@design-system/overlays";
import {
    SharedStateService,
    type WidgetAction,
    type WidgetMetadata,
} from "@shared-state/shared-state";
import { DesignSystemPreferencesService } from "../../core/state/design-system-preferences.service";
import { AppsDirectory } from "../apps/apps-directory";
import { WidgetEditorDialog } from "./components/widget-editor-dialog/widget-editor-dialog";
import { WidgetMenu } from "./components/widget-menu/widget-menu";
import { WorkspaceGrid } from "./components/workspace-grid/workspace-grid";
import type {
    TabConfig,
    WidgetEditorValue,
    WorkspaceConfig,
    WorkspaceWidget,
} from "./models/workbench.model";
import {
    APPS_TAB_ID,
    WORKSPACE_TABS,
} from "./constants/workspace-tabs.constants";
import { createMockWidgetStates } from "@testing-utils/testing-utils";
import { WidgetCatalog } from "./services/widget-catalog";
import { WorkbenchStore } from "./state/workbench.store";

@Component({
    selector: "app-workbench",
    imports: [
        DsTabBar,
        DsTabs,
        DsIcon,
        DsIconButton,
        DsMenu,
        DsNavList,
        DsButton,
        DsBadge,
        AppsDirectory,
        WorkspaceGrid,
        WidgetEditorDialog,
        WidgetMenu,
    ],
    templateUrl: "./workbench.html",
    styleUrl: "./workbench.scss",
})
export class Workbench {
    private readonly designSystem = inject(DsDesignSystemService);
    private readonly preferences = inject(DesignSystemPreferencesService);
    private readonly state = inject(SharedStateService);
    private readonly store = inject(WorkbenchStore);
    private readonly catalog = inject(WidgetCatalog);
    private readonly tabs: readonly TabConfig[] = WORKSPACE_TABS;

    protected readonly density = this.designSystem.density;
    protected readonly themeId = this.designSystem.theme;
    protected readonly isDarkMode = computed(
        () => this.designSystem.colorScheme() === "dark",
    );
    protected readonly colorSchemeToggleIcon = computed(() =>
        this.isDarkMode() ? "sun" : "moon",
    );
    protected readonly colorSchemeToggleLabel = computed(() =>
        this.isDarkMode() ? "Switch to light mode" : "Switch to dark mode",
    );
    protected readonly openTabs = signal<readonly TabConfig[]>(this.tabs);
    protected readonly activeTabId = signal<string>(
        this.tabs[0]?.id ?? APPS_TAB_ID,
    );
    protected readonly notice = signal("");
    protected readonly editorOpen = signal(false);
    protected readonly editingWidget = signal<WorkspaceWidget | undefined>(
        undefined,
    );

    constructor() {
        this.state.seedWidgetStates(createMockWidgetStates(this.tabs));
    }

    protected readonly isAppsActive = computed(
        () => this.activeTabId() === APPS_TAB_ID,
    );
    protected readonly tabItems = computed<readonly DsTabItem[]>(() => [
        {
            id: APPS_TAB_ID,
            label: "Apps",
            icon: "grid",
        },
        ...this.openTabs().map((tab) => ({
            id: tab.id,
            label: tab.label,
            icon: tab.icon,
            badge: tab.badge,
            badgeVariant: tab.badgeVariant,
            closable: true,
        })),
    ]);

    protected readonly activeTab = computed<TabConfig | undefined>(() =>
        this.openTabs().find((tab) => tab.id === this.activeTabId()),
    );
    protected readonly selectedWorkspaceId = linkedSignal<
        TabConfig | undefined,
        string | null
    >({
        source: this.activeTab,
        computation: () => null,
    });
    protected readonly activeWorkspace = computed<WorkspaceConfig | undefined>(
        () => {
            const tab = this.activeTab();
            if (!tab) {
                return undefined;
            }
            return (
                tab.workspaces.find(
                    (workspace) => workspace.id === this.selectedWorkspaceId(),
                ) ?? tab.workspaces[0]
            );
        },
    );

    protected readonly workspaceItems = computed<readonly DsNavItem[]>(
        () =>
            this.activeTab()?.workspaces.map((workspace) => ({
                id: workspace.id,
                label: workspace.label,
                icon: workspace.icon,
                badge: workspace.badge,
                badgeVariant: workspace.badgeVariant,
            })) ?? [],
    );
    private readonly activeWorkspaceId = computed(
        () => this.activeWorkspace()?.id ?? "",
    );
    private readonly activeWorkspaceWidgets = this.store.selectWorkspaceWidgets(
        this.activeWorkspaceId,
    );
    protected readonly widgetDefinitions = this.catalog.definitions;
    protected readonly widgetCatalogLoading = this.catalog.loading;
    protected readonly widgetCatalogHasError = this.catalog.hasError;
    protected readonly widgetCatalogFailedRemotes = this.catalog.failures;
    protected readonly placedWidgetCounts = computed<
        Readonly<Record<string, number>>
    >(() => {
        const counts: Record<string, number> = {};
        for (const widget of this.activeWorkspaceWidgets()) {
            counts[widget.type] = (counts[widget.type] ?? 0) + 1;
        }
        return counts;
    });

    protected readonly sizeMenuItems: readonly DsMenuItem[] = [
        {
            id: "sm",
            label: "Small",
            description: "Compact spacing and controls",
            meta: "16px",
        },
        {
            id: "md",
            label: "Normal",
            description: "Balanced default spacing",
            meta: "24px",
        },
        {
            id: "lg",
            label: "Large",
            description: "Comfortable, roomy spacing",
            meta: "32px",
        },
    ];

    protected readonly themeMenuItems: readonly DsMenuItem[] = DS_THEMES.map(
        (theme) => ({
            id: theme.id,
            label: theme.label,
            description: theme.description,
            meta: theme.id,
        }),
    );

    protected onTabChange(tabId: string | null): void {
        if (!tabId) {
            return;
        }
        this.activeTabId.set(tabId);
        this.notice.set("");
    }

    protected onTabClose(tab: DsTabItem): void {
        if (tab.id === APPS_TAB_ID) {
            return;
        }
        const tabs = this.openTabs();
        const index = tabs.findIndex((item) => item.id === tab.id);
        if (index < 0) {
            return;
        }
        const remaining = tabs.filter((item) => item.id !== tab.id);
        this.openTabs.set(remaining);
        if (this.activeTabId() === tab.id) {
            const fallback =
                remaining[Math.min(index, remaining.length - 1)] ?? null;
            this.activeTabId.set(fallback?.id ?? APPS_TAB_ID);
            this.notice.set("");
        }
    }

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

    protected onDensityChange(id: string | null): void {
        this.setDensity(id);
    }

    protected onSizeSelected(item: DsMenuItem): void {
        this.setDensity(item.id);
        this.notice.set(`Component size set to ${item.label} (${item.meta})`);
    }

    protected onThemeChange(id: string | null): void {
        if (id && isDsThemeId(id)) {
            this.preferences.setTheme(id);
        }
    }

    protected onThemeSelected(item: DsMenuItem): void {
        this.notice.set(`Token library set to ${item.label}`);
    }

    protected toggleColorScheme(): void {
        const nextScheme: DsColorScheme = this.isDarkMode() ? "light" : "dark";
        this.preferences.setColorScheme(nextScheme);
        this.notice.set(
            nextScheme === "dark" ? "Dark mode enabled" : "Light mode enabled",
        );
    }

    protected setNotice(message: string): void {
        this.notice.set(message);
    }

    private closeEditor(): void {
        this.editorOpen.set(false);
        this.editingWidget.set(undefined);
    }

    private setDensity(id: string | null): void {
        if (id === "sm" || id === "md" || id === "lg") {
            this.preferences.setDensity(id);
        }
    }
}
