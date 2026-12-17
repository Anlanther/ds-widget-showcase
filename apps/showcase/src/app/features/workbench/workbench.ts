import {
    ChangeDetectionStrategy,
    Component,
    computed,
    inject,
    signal,
} from "@angular/core";
import {
    DsBadge,
    DsButton,
    DsDensity,
    DsDensityDirective,
    DsDesignSystemService,
    DsIcon,
    DsIconButton,
    DsNavItem,
    DsNavList,
    DsTabBar,
    DsTabItem,
    DsTabs,
} from "@design-system/ui";
import { DsMenu, DsMenuItem } from "@design-system/ui/overlays";
import { TabConfig, WORKSPACE_TABS } from "./workbench.data";
import { ActivityWidget } from "./widgets/activity-widget";
import { GoalsWidget } from "./widgets/goals-widget";
import { SettingsWidget } from "./widgets/settings-widget";
import { ShowcaseWidget } from "./widgets/showcase-widget";
import { StatsWidget } from "./widgets/stats-widget";
import { TeamWidget } from "./widgets/team-widget";

@Component({
    selector: "app-workbench",
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [
        DsTabBar,
        DsTabs,
        DsIcon,
        DsIconButton,
        DsMenu,
        DsDensityDirective,
        DsNavList,
        DsButton,
        DsBadge,
        StatsWidget,
        TeamWidget,
        GoalsWidget,
        SettingsWidget,
        ActivityWidget,
        ShowcaseWidget,
    ],
    templateUrl: "./workbench.html",
    styleUrl: "./workbench.scss",
})
export class Workbench {
    private readonly designSystem = inject(DsDesignSystemService);
    private readonly tabs: readonly TabConfig[] = WORKSPACE_TABS;

    protected readonly density = signal<DsDensity>(this.designSystem.density());
    protected readonly activeTabId = signal<string>("overview");
    protected readonly selectedWorkspaceId = signal<string | null>(null);
    protected readonly notice = signal("");

    protected readonly tabItems = computed<readonly DsTabItem[]>(() =>
        this.tabs.map((tab) => ({
            id: tab.id,
            label: tab.label,
            icon: tab.icon,
            badge: tab.badge,
            badgeVariant: tab.badgeVariant,
        })),
    );

    protected readonly activeTab = computed<TabConfig>(
        () =>
            this.tabs.find((tab) => tab.id === this.activeTabId()) ??
            this.tabs[0],
    );

    protected readonly activeWorkspace = computed(() => {
        const tab = this.activeTab();
        return (
            tab.workspaces.find(
                (workspace) => workspace.id === this.selectedWorkspaceId(),
            ) ?? tab.workspaces[0]
        );
    });

    protected readonly workspaceItems = computed<readonly DsNavItem[]>(() =>
        this.activeTab().workspaces.map((workspace) => ({
            id: workspace.id,
            label: workspace.label,
            icon: workspace.icon,
            badge: workspace.badge,
            badgeVariant: workspace.badgeVariant,
        })),
    );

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

    protected onTabChange(tabId: string | null): void {
        if (!tabId) {
            return;
        }
        this.activeTabId.set(tabId);
        this.selectedWorkspaceId.set(null);
        this.notice.set("");
    }

    protected onWorkspaceSelect(item: DsNavItem): void {
        this.selectedWorkspaceId.set(item.id);
        this.notice.set(`${item.label} workspace opened`);
    }

    protected onDensityChange(id: string | null): void {
        if (id === "sm" || id === "md" || id === "lg") {
            this.density.set(id);
        }
    }

    protected onSizeSelected(item: DsMenuItem): void {
        const id = item.id;
        if (id === "sm" || id === "md" || id === "lg") {
            this.density.set(id);
        }
        this.notice.set(`Component size set to ${item.label} (${item.meta})`);
    }

    protected setNotice(message: string): void {
        this.notice.set(message);
    }
}
