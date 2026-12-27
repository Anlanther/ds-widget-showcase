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
import { InteropService } from "@interop/interop";
import { SharedStateService } from "@shared-state/shared-state";
import { createMockWidgetStates } from "@testing-utils/testing-utils";
import { filter, map } from "rxjs";
import { WidgetCatalog } from "../core/federation/widget-catalog";
import { ShowcaseHostBridge } from "../core/host/showcase-host-bridge";
import { AccessService } from "../core/state/access.service";
import { AuthService } from "../core/state/auth.service";
import { DesignSystemPreferencesService } from "../core/state/design-system-preferences.service";
import { WidgetCollapseStore } from "../core/state/widget-collapse.store";
import { WidgetStateStore } from "../core/state/widget-state.store";
import {
    NAVIGATION_LOCKED_REASON,
    NavigationLockService,
} from "../core/state/navigation-lock.service";
import { NotificationCenterService } from "../core/state/notification-center.service";
import { AppsPage } from "../features/apps/apps-page";
import type { AppCardItem } from "../features/apps/models/app-card.model";
import type { AppsView } from "../features/apps/models/apps-view.model";
import { CompositionsPage } from "../features/compositions/compositions-page";
import { WidgetLifecyclePage } from "../features/widget-lifecycle/widget-lifecycle-page";
import { AppCatalogStore } from "../features/apps/state/app-catalog/app-catalog.store";
import { UserAppsStore } from "../features/apps/state/user-apps.store";
import { WORKSPACE_TABS } from "../features/workbench/constants/workspace-tabs.constants";
import { AppChannelStore } from "../features/workbench/state/app-channel/app-channel.store";
import { WorkbenchStore } from "../features/workbench/state/workbench/workbench.store";
import { WorkspacePage } from "../features/workbench/workspace-page";
import { NotificationCenter } from "./components/notification-center/notification-center";
import {
    APPS_TAB_ID,
    COMPOSITIONS_TAB_ID,
    SHELL_TAB_GROUPS,
    WIDGET_LIFECYCLE_TAB_ID,
} from "./constants/shell-tabs.constants";
import { ShellNavigationStore } from "./state/shell-navigation.store";
import { appTabId, appWorkspaceId } from "./utils/app-tab";
import { installShowcaseDebugBridge } from "./utils/debug-bridge";
import { buildSessionRoleMenuItems } from "./utils/shell-menu-items";

@Component({
    selector: "app-shell",
    imports: [
        DsTabBar,
        DsTabs,
        DsIcon,
        DsIconButton,
        DsMenu,
        AppsPage,
        CompositionsPage,
        WidgetLifecyclePage,
        WorkspacePage,
        NotificationCenter,
    ],
    templateUrl: "./shell.html",
    styleUrl: "./shell.scss",
})
export class AppShell {
    private readonly designSystem = inject(DsDesignSystemService);
    private readonly preferences = inject(DesignSystemPreferencesService);
    private readonly widgetCollapse = inject(WidgetCollapseStore);
    private readonly widgetStateStore = inject(WidgetStateStore);
    private readonly state = inject(SharedStateService);
    private readonly channels = inject(InteropService);
    private readonly catalog = inject(WidgetCatalog);
    private readonly appCatalog = inject(AppCatalogStore);
    private readonly userApps = inject(UserAppsStore);
    private readonly appChannels = inject(AppChannelStore);
    private readonly store = inject(WorkbenchStore);
    private readonly auth = inject(AuthService);
    private readonly access = inject(AccessService);
    private readonly navigation = inject(ShellNavigationStore);
    private readonly navigationLock = inject(NavigationLockService);
    private readonly hostBridge = inject(ShowcaseHostBridge);
    private readonly notificationsCenter = inject(NotificationCenterService);
    private readonly destroyRef = inject(DestroyRef);
    private readonly router = inject(Router);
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
    protected readonly userMenuHeading = computed(
        () => this.auth.user()?.name ?? "Account",
        { debugName: "shell.userMenuHeading" },
    );
    protected readonly openTabs = this.navigation.openTabs;
    protected readonly activeTabId = this.navigation.activeTabId;
    protected readonly activeTab = this.navigation.activeTab;
    protected readonly appsView = this.navigation.appsView;
    protected readonly isAppsActive = this.navigation.isAppsActive;
    protected readonly isCompositionsActive =
        this.navigation.isCompositionsActive;
    protected readonly isWidgetLifecycleActive =
        this.navigation.isWidgetLifecycleActive;
    protected readonly isWorkspaceAdmin = this.access.isWorkspaceAdmin;
    protected readonly navigationLocked = this.navigationLock.locked;
    protected readonly notice = signal("", { debugName: "shell.notice" });

    constructor() {
        this.state.seedWidgetStates(createMockWidgetStates(WORKSPACE_TABS));
        const cleanupDebugBridge = installShowcaseDebugBridge({
            auth: this.auth,
            access: this.access,
            workbench: this.store,
            appCatalog: this.appCatalog,
            userApps: this.userApps,
            sharedState: this.state,
            channels: this.channels,
            catalog: this.catalog,
            designSystem: this.designSystem,
            preferences: this.preferences,
            widgetCollapse: this.widgetCollapse,
            widgetState: this.widgetStateStore,
            hostBridge: this.hostBridge,
            navigationLock: this.navigationLock,
            notifications: this.notificationsCenter,
        });
        this.destroyRef.onDestroy(cleanupDebugBridge);
        effect(
            () => {
                const url = this.routeUrl();
                if (!this.appCatalog.loaded()) {
                    return;
                }
                const result = untracked(() => this.navigation.applyRoute(url));
                if (!result.ok) {
                    untracked(() => {
                        this.navigation.restoreActivePageUrl();
                        if (result.reason === NAVIGATION_LOCKED_REASON) {
                            this.navigationLock.showBlockedFeedback();
                        }
                    });
                }
            },
            { debugName: "shell.applyRoute" },
        );
        effect(
            () => {
                if (!this.appCatalog.loaded()) {
                    return;
                }
                this.appCatalog.apps();
                untracked(() => this.navigation.reconcileCatalog());
            },
            { debugName: "shell.reconcileCatalog" },
        );
        let catalogTrackingInitialized = false;
        let knownAppIds = new Set<string>();
        let knownWorkspaceIds = new Set<string>();
        effect(
            () => {
                if (!this.appCatalog.loaded()) {
                    return;
                }
                const apps = this.appCatalog.apps();
                untracked(() => {
                    const nextAppIds = new Set(apps.map((app) => app.id));
                    const nextWorkspaceIds = new Set<string>();
                    for (const app of apps) {
                        for (const workspace of app.workspaces) {
                            nextWorkspaceIds.add(
                                appWorkspaceId(appTabId(app.id), workspace.key),
                            );
                        }
                    }
                    if (catalogTrackingInitialized) {
                        for (const workspaceId of knownWorkspaceIds) {
                            if (nextWorkspaceIds.has(workspaceId)) {
                                continue;
                            }
                            this.store.removeWorkspace(workspaceId);
                            this.widgetStateStore.removeWorkspace(workspaceId);
                        }
                        for (const appId of knownAppIds) {
                            if (!nextAppIds.has(appId)) {
                                this.appChannels.removeApp(appId);
                            }
                        }
                    }
                    knownAppIds = nextAppIds;
                    knownWorkspaceIds = nextWorkspaceIds;
                    catalogTrackingInitialized = true;
                });
            },
            { debugName: "shell.reconcileCatalogCleanup" },
        );
        effect(
            () => {
                const catalogData = this.catalog.data();
                this.openTabs();
                if (!catalogData) {
                    return;
                }
                untracked(() => this.navigation.ensureOpenAppWidgets());
            },
            { debugName: "shell.ensureAppWidgets" },
        );
        effect(
            () => {
                this.isWorkspaceAdmin();
                this.activeTabId();
                untracked(() => this.navigation.reconcileAccess());
            },
            { debugName: "shell.reconcileAccess" },
        );
    }

    protected readonly tabItems = computed<readonly DsTabItem[]>(
        () => {
            const adminTabs: readonly DsTabItem[] = this.isWorkspaceAdmin()
                ? [
                      {
                          id: COMPOSITIONS_TAB_ID,
                          label: "Compositions",
                          icon: "sliders",
                          group: SHELL_TAB_GROUPS.fixed,
                          testId: `shell-tab-${COMPOSITIONS_TAB_ID}`,
                      },
                      {
                          id: WIDGET_LIFECYCLE_TAB_ID,
                          label: "Lifecycle",
                          icon: "activity",
                          group: SHELL_TAB_GROUPS.fixed,
                          testId: `shell-tab-${WIDGET_LIFECYCLE_TAB_ID}`,
                      },
                  ]
                : [];
            return [
                {
                    id: APPS_TAB_ID,
                    label: "Apps",
                    icon: "grid",
                    group: SHELL_TAB_GROUPS.fixed,
                    testId: `shell-tab-${APPS_TAB_ID}`,
                },
                ...adminTabs,
                ...this.openTabs().map((tab) => ({
                    id: tab.id,
                    label: tab.label,
                    icon: tab.icon,
                    badge: tab.badge,
                    badgeVariant: tab.badgeVariant,
                    closable: true,
                    group: SHELL_TAB_GROUPS.workspaces,
                    testId: `shell-tab-${tab.slug ?? tab.id}`,
                })),
            ];
        },
        { debugName: "shell.tabItems" },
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

    protected readonly sessionRoleMenuItems = computed<readonly DsMenuItem[]>(
        () => buildSessionRoleMenuItems(this.access.role(), this.auth.groups()),
        { debugName: "shell.sessionRoleMenuItems" },
    );

    protected readonly userMenuItems = computed<readonly DsMenuItem[]>(
        () => {
            const themeId = this.themeId();
            const density = this.density();
            const darkMode = this.isDarkMode();
            return [
                ...this.sessionRoleMenuItems(),
                ...this.themeMenuItems.map((item, index) => ({
                    ...item,
                    id: `theme:${item.id}`,
                    icon: item.id === themeId ? "check" : "palette",
                    separatorBefore: index === 0,
                })),
                {
                    id: "toggle-color-scheme",
                    label: darkMode
                        ? "Switch to light mode"
                        : "Switch to dark mode",
                    description: darkMode
                        ? "Dark mode is on"
                        : "Light mode is on",
                    icon: darkMode ? "sun" : "moon",
                    separatorBefore: true,
                },
                ...this.sizeMenuItems.map((item, index) => ({
                    ...item,
                    id: `density:${item.id}`,
                    icon: item.id === density ? "check" : "sliders",
                    separatorBefore: index === 0,
                })),
                {
                    id: "logout",
                    label: "Log out",
                    description: "Return to the authorize page",
                    icon: "x",
                    danger: true,
                    separatorBefore: true,
                },
            ];
        },
        { debugName: "shell.userMenuItems" },
    );

    protected onTabChange(tabId: string | null): void {
        if (!tabId) {
            return;
        }
        const result = this.navigation.selectTab(tabId);
        if (result.ok) {
            this.notice.set("");
            return;
        }
        this.handleNavigationFailure(result.reason);
    }

    protected onTabClose(tab: DsTabItem): void {
        const wasActive = this.activeTabId() === tab.id;
        const result = this.navigation.closeTab(tab.id);
        if (!result.ok) {
            this.handleNavigationFailure(result.reason);
            return;
        }
        if (wasActive) {
            this.notice.set("");
        }
    }

    protected onAppsViewChange(view: AppsView): void {
        const result = this.navigation.selectAppsView(view);
        if (result.ok) {
            this.notice.set("");
            return;
        }
        this.handleNavigationFailure(result.reason);
    }

    protected onOpenApp(card: AppCardItem): void {
        const result = this.navigation.openApp(card, { navigate: true });
        if (result.ok) {
            this.notice.set("");
            return;
        }
        this.handleNavigationFailure(result.reason);
    }

    protected onUserMenuSelect(item: DsMenuItem): void {
        if (item.id.startsWith("theme:")) {
            const themeId = item.id.slice("theme:".length);
            if (isDsThemeId(themeId)) {
                this.preferences.setTheme(themeId);
                const theme = DS_THEMES.find((option) => option.id === themeId);
                this.notice.set(
                    `Token library set to ${theme?.label ?? themeId}`,
                );
            }
            return;
        }
        if (item.id === "toggle-color-scheme") {
            this.toggleColorScheme();
            return;
        }
        if (item.id.startsWith("density:")) {
            const densityId = item.id.slice("density:".length);
            this.setDensity(densityId);
            const size = this.sizeMenuItems.find(
                (option) => option.id === densityId,
            );
            if (size) {
                this.notice.set(
                    `Component size set to ${size.label} (${size.meta})`,
                );
            }
            return;
        }
        if (item.id === "logout") {
            void this.logout();
        }
    }

    protected toggleColorScheme(): void {
        const nextScheme: DsColorScheme = this.isDarkMode() ? "light" : "dark";
        this.preferences.setColorScheme(nextScheme);
        this.notice.set(
            nextScheme === "dark" ? "Dark mode enabled" : "Light mode enabled",
        );
    }

    private async logout(): Promise<void> {
        const target = await this.auth.logout(this.router.url);
        await this.router.navigateByUrl(target);
    }

    protected setNotice(message: string): void {
        this.notice.set(message);
    }

    protected onWorkspaceNoticeChange(tabId: string, message: string): void {
        if (tabId === this.activeTabId()) {
            this.notice.set(message);
        }
    }

    private handleNavigationFailure(reason: string): void {
        if (
            this.navigationLock.locked() ||
            reason === NAVIGATION_LOCKED_REASON
        ) {
            this.navigationLock.showBlockedFeedback();
        }
    }

    private setDensity(id: string): void {
        if (id === "sm" || id === "md" || id === "lg") {
            this.preferences.setDensity(id);
        }
    }
}
