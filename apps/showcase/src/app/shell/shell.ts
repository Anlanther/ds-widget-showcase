import { Component, computed, inject, signal } from "@angular/core";
import {
    DS_THEMES,
    DsColorScheme,
    DsDesignSystemService,
    DsIcon,
    DsIconButton,
    isDsThemeId,
} from "@design-system/ui";
import { DsTabBar, DsTabItem, DsTabs } from "@design-system/navigation";
import { DsMenu, DsMenuItem } from "@design-system/overlays";
import { SharedStateService } from "@shared-state/shared-state";
import { createMockWidgetStates } from "@testing-utils/testing-utils";
import { DesignSystemPreferencesService } from "../core/state/design-system-preferences.service";
import { AppsDirectory } from "../features/apps/apps-directory";
import { MyApps } from "../features/apps/my-apps";
import { WORKSPACE_TABS } from "../features/workbench/constants/workspace-tabs.constants";
import type { TabConfig } from "../features/workbench/models/workbench.model";
import { WorkspacePage } from "../features/workbench/workspace-page";
import {
    APPS_TAB_ID,
    MY_APPS_TAB_ID,
    SHELL_TAB_GROUPS,
} from "./constants/shell-tabs.constants";

@Component({
    selector: "app-shell",
    imports: [
        DsTabBar,
        DsTabs,
        DsIcon,
        DsIconButton,
        DsMenu,
        AppsDirectory,
        MyApps,
        WorkspacePage,
    ],
    templateUrl: "./shell.html",
    styleUrl: "./shell.scss",
})
export class AppShell {
    private readonly designSystem = inject(DsDesignSystemService);
    private readonly preferences = inject(DesignSystemPreferencesService);
    private readonly state = inject(SharedStateService);
    private readonly tabs: readonly TabConfig[] = WORKSPACE_TABS;
    private readonly permanentTabIds = new Set<string>([
        APPS_TAB_ID,
        MY_APPS_TAB_ID,
    ]);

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

    constructor() {
        this.state.seedWidgetStates(createMockWidgetStates(this.tabs));
    }

    protected readonly isAppsActive = computed(
        () => this.activeTabId() === APPS_TAB_ID,
    );
    protected readonly isMyAppsActive = computed(
        () => this.activeTabId() === MY_APPS_TAB_ID,
    );
    protected readonly tabItems = computed<readonly DsTabItem[]>(() => [
        {
            id: APPS_TAB_ID,
            label: "Apps",
            icon: "grid",
            group: SHELL_TAB_GROUPS.fixed,
        },
        {
            id: MY_APPS_TAB_ID,
            label: "My Apps",
            icon: "user",
            group: SHELL_TAB_GROUPS.fixed,
        },
        ...this.openTabs().map((tab) => ({
            id: tab.id,
            label: tab.label,
            icon: tab.icon,
            badge: tab.badge,
            badgeVariant: tab.badgeVariant,
            closable: true,
            group: SHELL_TAB_GROUPS.workspaces,
        })),
    ]);
    protected readonly activeTab = computed<TabConfig | undefined>(() =>
        this.openTabs().find((tab) => tab.id === this.activeTabId()),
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
        this.notice.set("");
    }

    protected onTabClose(tab: DsTabItem): void {
        if (this.permanentTabIds.has(tab.id)) {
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

    protected onOpenApps(): void {
        this.activeTabId.set(APPS_TAB_ID);
        this.notice.set("");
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

    private setDensity(id: string | null): void {
        if (id === "sm" || id === "md" || id === "lg") {
            this.preferences.setDensity(id);
        }
    }
}
