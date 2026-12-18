import {
    ChangeDetectionStrategy,
    Component,
    computed,
    inject,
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
    DsThemeId,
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
import { storeColorScheme } from "../../color-scheme-preference";
import { TabConfig, WORKSPACE_TABS } from "./workbench.data";
import { ActivityWidget } from "./widgets/activity-widget/components/activity-widget";
import { ControlsWidget } from "./widgets/controls-widget/components/controls-widget";
import { GoalsWidget } from "./widgets/goals-widget/components/goals-widget";
import { SettingsWidget } from "./widgets/settings-widget/components/settings-widget";
import { ShowcaseWidget } from "./widgets/showcase-widget/components/showcase-widget";
import { StatsWidget } from "./widgets/stats-widget/components/stats-widget";
import { SurfaceLabWidget } from "./widgets/surface-lab-widget/components/surface-lab-widget";
import { TeamWidget } from "./widgets/team-widget/components/team-widget";
import { TokenPreviewWidget } from "./widgets/token-preview-widget/components/token-preview-widget";

@Component({
    selector: "app-workbench",
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [
        DsTabBar,
        DsTabs,
        DsIcon,
        DsIconButton,
        DsMenu,
        DsNavList,
        DsButton,
        DsBadge,
        StatsWidget,
        TeamWidget,
        GoalsWidget,
        SettingsWidget,
        ActivityWidget,
        ShowcaseWidget,
        TokenPreviewWidget,
        SurfaceLabWidget,
        ControlsWidget,
    ],
    templateUrl: "./workbench.html",
    styleUrl: "./workbench.scss",
})
export class Workbench {
    private readonly designSystem = inject(DsDesignSystemService);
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
        this.selectedWorkspaceId.set(null);
        this.notice.set("");
    }

    protected onWorkspaceSelect(item: DsNavItem): void {
        this.selectedWorkspaceId.set(item.id);
        this.notice.set(`${item.label} workspace opened`);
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
            this.designSystem.setTheme(id);
        }
    }

    protected onThemeSelected(item: DsMenuItem): void {
        this.notice.set(`Token library set to ${item.label}`);
    }

    protected toggleColorScheme(): void {
        const nextScheme: DsColorScheme = this.isDarkMode() ? "light" : "dark";
        this.designSystem.setColorScheme(nextScheme);
        storeColorScheme(nextScheme);
        this.notice.set(
            nextScheme === "dark" ? "Dark mode enabled" : "Light mode enabled",
        );
    }

    protected setNotice(message: string): void {
        this.notice.set(message);
    }

    private setDensity(id: string | null): void {
        if (id === "sm" || id === "md" || id === "lg") {
            this.designSystem.setDensity(id);
        }
    }
}
