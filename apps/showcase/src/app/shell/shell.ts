import {
    Component,
    DestroyRef,
    computed,
    effect,
    inject,
    signal,
    untracked,
} from "@angular/core";
import { toSignal } from "@angular/core/rxjs-interop";
import { NavigationEnd, Router } from "@angular/router";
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
import {
    SharedStateService,
    WidgetChannelService,
} from "@shared-state/shared-state";
import { createMockWidgetStates } from "@testing-utils/testing-utils";
import { filter, map } from "rxjs";
import { WidgetCatalog } from "../core/federation/widget-catalog";
import { AccessService } from "../core/state/access.service";
import { AuthService } from "../core/state/auth.service";
import { DesignSystemPreferencesService } from "../core/state/design-system-preferences.service";
import { AppsDirectory } from "../features/apps/apps-directory";
import type { AppCardItem } from "../features/apps/models/app-card.model";
import { createdAppToCard } from "../features/apps/models/app-card.model";
import type { UserApp } from "../features/apps/models/user-app.model";
import { MyApps } from "../features/apps/my-apps";
import { BUILT_IN_APPS } from "../features/apps/constants/built-in-apps.constants";
import { builtInAppToCard } from "../features/apps/models/built-in-app.model";
import { UserAppsStore } from "../features/apps/state/user-apps.store";
import { WORKSPACE_TABS } from "../features/workbench/constants/workspace-tabs.constants";
import { WorkbenchStore } from "../features/workbench/state/workbench/workbench.store";
import { WorkspacePage } from "../features/workbench/workspace-page";
import {
    APPS_TAB_ID,
    MY_APPS_TAB_ID,
    SHELL_TAB_GROUPS,
} from "./constants/shell-tabs.constants";
import type { ShellTab } from "./models/shell-tab.model";
import { appTabId, createAppTab } from "./utils/app-tab";
import { installShowcaseDebugBridge } from "./utils/debug-bridge";
import { parseShellRoute, routePathForTab } from "./utils/shell-routes";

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
    private readonly channels = inject(WidgetChannelService);
    private readonly catalog = inject(WidgetCatalog);
    private readonly userApps = inject(UserAppsStore);
    private readonly store = inject(WorkbenchStore);
    private readonly auth = inject(AuthService);
    private readonly access = inject(AccessService);
    private readonly destroyRef = inject(DestroyRef);
    private readonly router = inject(Router);
    private readonly tabs: readonly ShellTab[] = WORKSPACE_TABS;
    private readonly defaultTabId = this.tabs[0]?.id ?? APPS_TAB_ID;
    private readonly permanentTabIds = new Set<string>([
        APPS_TAB_ID,
        MY_APPS_TAB_ID,
    ]);
    private readonly routeUrl = toSignal(
        this.router.events.pipe(
            filter(
                (event): event is NavigationEnd =>
                    event instanceof NavigationEnd,
            ),
            map((event) => event.urlAfterRedirects),
        ),
        { initialValue: this.router.url },
    );

    protected readonly density = this.designSystem.density;
    protected readonly themeId = this.designSystem.theme;
    protected readonly isDarkMode = computed(
        () => this.designSystem.colorScheme() === "dark",
        { debugName: "shell.isDarkMode" },
    );
    protected readonly colorSchemeToggleIcon = computed(
        () => (this.isDarkMode() ? "sun" : "moon"),
        { debugName: "shell.colorSchemeToggleIcon" },
    );
    protected readonly colorSchemeToggleLabel = computed(
        () =>
            this.isDarkMode() ? "Switch to light mode" : "Switch to dark mode",
        { debugName: "shell.colorSchemeToggleLabel" },
    );
    protected readonly openTabs = signal<readonly ShellTab[]>(this.tabs, {
        debugName: "shell.openTabs",
    });
    protected readonly activeTabId = signal<string>(this.defaultTabId, {
        debugName: "shell.activeTabId",
    });
    protected readonly notice = signal("", { debugName: "shell.notice" });

    constructor() {
        this.state.seedWidgetStates(createMockWidgetStates(this.tabs));
        const cleanupDebugBridge = installShowcaseDebugBridge({
            auth: this.auth,
            access: this.access,
            workbench: this.store,
            userApps: this.userApps,
            sharedState: this.state,
            channels: this.channels,
            catalog: this.catalog,
            designSystem: this.designSystem,
            preferences: this.preferences,
        });
        this.destroyRef.onDestroy(cleanupDebugBridge);
        effect(
            () => {
                const url = this.routeUrl();
                const createdApps = this.userApps.createdApps();
                untracked(() => this.applyRoute(url, createdApps));
            },
            { debugName: "shell.applyRoute" },
        );
        effect(
            () => {
                const catalogData = this.catalog.data();
                const tabs = this.openTabs();
                if (!catalogData) {
                    return;
                }
                untracked(() => {
                    for (const tab of tabs) {
                        this.ensureAppWidgets(tab);
                    }
                });
            },
            { debugName: "shell.ensureAppWidgets" },
        );
    }

    protected readonly isAppsActive = computed(
        () => this.activeTabId() === APPS_TAB_ID,
        { debugName: "shell.isAppsActive" },
    );
    protected readonly isMyAppsActive = computed(
        () => this.activeTabId() === MY_APPS_TAB_ID,
        { debugName: "shell.isMyAppsActive" },
    );
    protected readonly tabItems = computed<readonly DsTabItem[]>(
        () => [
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
        ],
        { debugName: "shell.tabItems" },
    );
    protected readonly activeTab = computed<ShellTab | undefined>(
        () => this.openTabs().find((tab) => tab.id === this.activeTabId()),
        { debugName: "shell.activeTab" },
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
        this.navigateToTab(tabId);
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
            const fallbackId = fallback?.id ?? APPS_TAB_ID;
            this.activeTabId.set(fallbackId);
            this.notice.set("");
            this.navigateToTab(fallbackId);
        }
    }

    protected onOpenApps(): void {
        this.activeTabId.set(APPS_TAB_ID);
        this.notice.set("");
        this.navigateToTab(APPS_TAB_ID);
    }

    protected onOpenApp(card: AppCardItem): void {
        this.openApp(card, true);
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

    protected onWorkspaceNoticeChange(tabId: string, message: string): void {
        if (tabId === this.activeTabId()) {
            this.notice.set(message);
        }
    }

    private openApp(card: AppCardItem, navigate: boolean): void {
        const tabId = appTabId(card.id);
        const existing = this.openTabs().find((tab) => tab.id === tabId);
        const tab = existing ?? createAppTab(card);
        if (!existing) {
            this.openTabs.update((tabs) => [...tabs, tab]);
        }
        this.ensureAppWidgets(tab);
        this.activeTabId.set(tabId);
        this.notice.set("");
        if (navigate) {
            this.navigateToTab(tabId);
        }
    }

    private ensureAppWidgets(tab: ShellTab): void {
        const workspace = tab.workspaces[0];
        if (!workspace || !tab.widgetTypes?.length) {
            return;
        }
        for (const widgetType of tab.widgetTypes) {
            const definition = this.catalog
                .definitions()
                .find((item) => item.type === widgetType);
            if (definition) {
                this.store.ensureWidgetFromDefinition(workspace.id, definition);
            }
        }
    }

    private applyRoute(url: string, createdApps: readonly UserApp[]): void {
        const route = parseShellRoute(url);
        switch (route.kind) {
            case "default":
                this.activateTab(this.defaultTabId);
                return;
            case "apps":
                this.activateTab(APPS_TAB_ID);
                return;
            case "my-apps":
                this.activateTab(MY_APPS_TAB_ID);
                return;
            case "workspace":
                this.activateWorkspaceRoute(route.tabId);
                return;
            case "app":
                this.activateAppRoute(route.slug, createdApps);
                return;
            default:
                this.redirectToDefault();
        }
    }

    private activateTab(tabId: string): void {
        const exists =
            tabId === APPS_TAB_ID ||
            tabId === MY_APPS_TAB_ID ||
            this.openTabs().some((tab) => tab.id === tabId);
        if (!exists) {
            this.redirectToDefault();
            return;
        }
        if (this.activeTabId() !== tabId) {
            this.activeTabId.set(tabId);
            this.notice.set("");
        }
    }

    private activateWorkspaceRoute(tabId: string): void {
        const tab = this.openTabs().find((item) => item.id === tabId);
        if (!tab || tab.slug) {
            this.redirectToDefault();
            return;
        }
        this.activateTab(tabId);
    }

    private activateAppRoute(
        slug: string,
        createdApps: readonly UserApp[],
    ): void {
        const openTab = this.openTabs().find((tab) => tab.slug === slug);
        if (openTab) {
            this.activateTab(openTab.id);
            return;
        }
        const card = this.findAppCardBySlug(slug, createdApps);
        if (!card) {
            this.redirectToDefault();
            return;
        }
        this.openApp(card, false);
    }

    private findAppCardBySlug(
        slug: string,
        createdApps: readonly UserApp[],
    ): AppCardItem | undefined {
        const builtInCard = BUILT_IN_APPS.map((app) =>
            builtInAppToCard(app),
        ).find((card) => card.slug === slug);
        if (builtInCard) {
            return builtInCard;
        }
        return createdApps
            .map(createdAppToCard)
            .find((card) => card.slug === slug);
    }

    private navigateToTab(tabId: string): void {
        const tab = this.openTabs().find((item) => item.id === tabId);
        this.navigateToPath(routePathForTab(tab, tabId, this.defaultTabId));
    }

    private navigateToPath(path: string): void {
        if (this.router.url === path) {
            return;
        }
        void this.router.navigateByUrl(path);
    }

    private redirectToDefault(): void {
        if (this.router.url !== "/") {
            void this.router.navigateByUrl("/", { replaceUrl: true });
            return;
        }
        this.activateTab(this.defaultTabId);
    }

    private setDensity(id: string | null): void {
        if (id === "sm" || id === "md" || id === "lg") {
            this.preferences.setDensity(id);
        }
    }
}
