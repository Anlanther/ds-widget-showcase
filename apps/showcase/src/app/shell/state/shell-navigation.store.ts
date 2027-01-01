import { Injectable, effect, inject, untracked } from "@angular/core";
import { toSignal } from "@angular/core/rxjs-interop";
import { NavigationEnd, Router } from "@angular/router";
import { filter, map } from "rxjs";
import { AccessService } from "../../core/state/access.service";
import { appIdForTabId } from "../../core/state/app-identity";
import {
    NAVIGATION_LOCKED_REASON,
    NavigationLockService,
} from "../../core/state/navigation-lock.service";
import type { AppsView } from "../../features/apps/models/apps-view.model";
import { DEFAULT_APPS_VIEW } from "../../features/apps/models/apps-view.model";
import { AppCatalogStore } from "../../features/apps/state/app-catalog/app-catalog.store";
import { WorkspaceSelectionStore } from "../../features/workbench/state/workspace-selection/workspace-selection.store";
import {
    APPS_TAB_ID,
    isAdminOnlyTab,
    isShellFixedTabId,
} from "../constants/shell-tabs.constants";
import { createAppTab } from "../models/shell-tab.model";
import { ShellRouteService } from "../services/shell-route.service";
import {
    snapshotShellCatalogIds,
    type ShellCatalogIdSnapshot,
} from "./shell-catalog-snapshot";
import { ShellCatalogSync } from "./shell-catalog-sync";
import { deniedTargetResult } from "./shell-navigation-access";
import type {
    OpenAppOptions,
    ShellNavigationResult,
} from "./shell-navigation.model";
import { ShellNavigationState } from "./shell-navigation.state";
import {
    fallbackTabId,
    planOpenTabReconciliation,
} from "./shell-tab-reconciliation";

/**
 * Route-scoped shell navigation intents, URL synchronization, and catalog
 * reconciliation. Tab signals and derived tabs live in ShellNavigationState;
 * catalog cleanup and widget ensuring live in ShellCatalogSync.
 */
@Injectable()
export class ShellNavigationStore {
    private readonly router = inject(Router);
    private readonly appCatalog = inject(AppCatalogStore);
    private readonly workspaceSelection = inject(WorkspaceSelectionStore);
    private readonly navigationLock = inject(NavigationLockService);
    private readonly access = inject(AccessService);
    private readonly routes = inject(ShellRouteService);
    private readonly catalogSync = inject(ShellCatalogSync);
    private readonly state = new ShellNavigationState(
        this.appCatalog,
        this.access,
    );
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

    readonly openTabs = this.state.openTabs;
    readonly activeTabId = this.state.activeTabId;
    readonly appsView = this.state.appsView;
    readonly activeTab = this.state.activeTab;
    readonly activeFixedTab = this.state.activeFixedTab;
    readonly isWorkspaceAdmin = this.state.isWorkspaceAdmin;

    constructor() {
        this.syncRouteWithUrl();
        this.syncCatalogChanges();
        this.syncOpenAppWidgets();
        this.syncAccess();
    }

    selectTab(tabId: string): ShellNavigationResult {
        if (!this.canAccessTab(tabId)) {
            return {
                ok: false,
                reason: `Tab "${tabId}" is only available to workspace admins.`,
            };
        }
        if (!this.tabExists(tabId)) {
            return { ok: false, reason: `Unknown tab "${tabId}".` };
        }
        if (this.activeTabId() === tabId) {
            return { ok: true };
        }
        if (this.navigationLock.locked()) {
            return this.lockedResult();
        }
        this.state.setActiveTab(tabId);
        this.navigateToTab(tabId);
        return { ok: true };
    }

    selectAppsView(view: AppsView): ShellNavigationResult {
        if (this.appsView() === view && this.activeTabId() === APPS_TAB_ID) {
            return { ok: true };
        }
        if (this.navigationLock.locked()) {
            return this.lockedResult();
        }
        this.state.setActiveTab(APPS_TAB_ID);
        this.state.setAppsView(view);
        this.navigateToPath(this.routes.pathForAppsView(view));
        return { ok: true };
    }

    closeTab(tabId: string): ShellNavigationResult {
        if (isShellFixedTabId(tabId)) {
            return { ok: true };
        }
        const tabs = this.openTabs();
        const index = tabs.findIndex((tab) => tab.id === tabId);
        if (index < 0) {
            return { ok: false, reason: `Unknown tab "${tabId}".` };
        }
        const isActive = this.activeTabId() === tabId;
        if (isActive && this.navigationLock.locked()) {
            return this.lockedResult();
        }
        this.state.removeOpenApp(appIdForTabId(tabId));
        this.workspaceSelection.clearTab(tabId);
        if (!isActive) {
            return { ok: true };
        }
        const fallbackId = fallbackTabId(this.openTabs(), index);
        this.state.setActiveTab(fallbackId);
        this.navigateToTab(fallbackId);
        return { ok: true };
    }

    openApp(
        appId: string,
        options: OpenAppOptions = {},
    ): ShellNavigationResult {
        if (this.navigationLock.locked()) {
            return this.lockedResult();
        }
        const denial = deniedTargetResult(
            "App",
            appId,
            this.access.appDecision(appId),
        );
        if (denial) {
            return denial;
        }
        return this.openAppInternal(appId, options);
    }

    private applyRoute(url: string): ShellNavigationResult {
        const route = this.routes.parse(url);
        if (this.navigationLock.locked()) {
            return this.routes.isRouteForActivePage(
                route,
                this.activeTabId(),
                this.activeTab(),
                this.appsView(),
            )
                ? { ok: true }
                : this.lockedResult();
        }
        switch (route.kind) {
            case "default":
                this.activateExistingTab(APPS_TAB_ID);
                this.state.setAppsView(DEFAULT_APPS_VIEW);
                this.navigateToPath(
                    this.routes.pathForAppsView(DEFAULT_APPS_VIEW),
                    { replaceUrl: true },
                );
                return { ok: true };
            case "fixed":
                if (route.tabId === APPS_TAB_ID) {
                    this.activateExistingTab(APPS_TAB_ID);
                    this.state.setAppsView(route.view ?? DEFAULT_APPS_VIEW);
                    if (route.canonicalize) {
                        this.navigateToPath(
                            this.routes.pathForAppsView(
                                route.view ?? DEFAULT_APPS_VIEW,
                            ),
                            { replaceUrl: true },
                        );
                    }
                    return { ok: true };
                }
                this.activateExistingTab(route.tabId);
                return { ok: true };
            case "app":
                this.activateAppRoute(route.slug);
                return { ok: true };
            case "workspace":
                this.activateExistingTab(route.tabId);
                return { ok: true };
            default:
                this.redirectToDefault();
                return { ok: true };
        }
    }

    private reconcileOpenTabs(): void {
        const plan = planOpenTabReconciliation(
            this.state.openAppIds(),
            this.state.openableCardsById(),
            this.activeTabId(),
        );
        if (!plan) {
            return;
        }
        for (const tabId of plan.removedTabIds) {
            this.workspaceSelection.clearTab(tabId);
        }
        this.state.setOpenAppIds(plan.remainingAppIds);
        if (plan.removedActiveIndex < 0) {
            return;
        }
        const fallbackId = fallbackTabId(
            this.openTabs(),
            plan.removedActiveIndex,
        );
        this.state.setActiveTab(fallbackId);
        this.navigateToTab(fallbackId);
    }

    private restoreActivePageUrl(): void {
        const path = this.routes.pathForTab(
            this.activeTab(),
            this.activeTabId(),
            this.appsView(),
        );
        this.navigateToPath(path, { replaceUrl: true });
    }

    private syncRouteWithUrl(): void {
        effect(
            () => {
                const url = this.routeUrl();
                if (!this.appCatalog.loaded()) {
                    return;
                }
                const result = untracked(() => this.applyRoute(url));
                if (!result.ok) {
                    untracked(() => {
                        this.restoreActivePageUrl();
                        if (result.reason === NAVIGATION_LOCKED_REASON) {
                            this.navigationLock.showBlockedFeedback();
                        }
                    });
                }
            },
            { debugName: "shellNavigation.applyRoute" },
        );
    }

    private syncCatalogChanges(): void {
        let previousCatalog: ShellCatalogIdSnapshot | null = null;
        effect(
            () => {
                this.access.effectiveAccess();
                if (!this.appCatalog.loaded()) {
                    return;
                }
                const apps = this.appCatalog.apps();
                untracked(() => {
                    this.reconcileOpenTabs();
                    const currentCatalog = snapshotShellCatalogIds(apps);
                    if (previousCatalog) {
                        this.catalogSync.pruneRemovedCatalogState(
                            previousCatalog,
                            currentCatalog,
                        );
                    }
                    previousCatalog = currentCatalog;
                });
            },
            { debugName: "shellNavigation.reconcileCatalog" },
        );
    }

    private syncOpenAppWidgets(): void {
        effect(
            () => {
                const tabs = this.openTabs();
                if (!this.catalogSync.widgetsReady()) {
                    return;
                }
                untracked(() => {
                    for (const tab of tabs) {
                        this.catalogSync.ensureAppWidgets(tab);
                    }
                });
            },
            { debugName: "shellNavigation.ensureAppWidgets" },
        );
    }

    private syncAccess(): void {
        effect(
            () => {
                this.isWorkspaceAdmin();
                this.activeTabId();
                untracked(() => this.reconcileAccess());
            },
            { debugName: "shellNavigation.reconcileAccess" },
        );
    }

    private reconcileAccess(): void {
        if (this.canAccessTab(this.activeTabId())) {
            return;
        }
        this.redirectToApps();
    }

    private openAppInternal(
        appId: string,
        options: OpenAppOptions = {},
    ): ShellNavigationResult {
        const card = this.appCatalog
            .cards()
            .find((candidate) => candidate.id === appId);
        if (!card) {
            return { ok: false, reason: `App "${appId}" was not found.` };
        }
        const tab = createAppTab(card);
        const workspace = options.workspaceId
            ? tab.workspaces.find(
                  (candidate) => candidate.id === options.workspaceId,
              )
            : undefined;
        if (options.workspaceId && !workspace) {
            return {
                ok: false,
                reason: `Workspace "${options.workspaceId}" was not found in ${card.name}.`,
            };
        }
        if (workspace) {
            const denial = deniedTargetResult(
                "Workspace",
                workspace.id,
                this.access.workspaceDecision(appId, workspace.id),
            );
            if (denial) {
                return denial;
            }
        }
        this.state.appendOpenApp(appId);
        this.state.setActiveTab(tab.id);
        if (workspace) {
            this.workspaceSelection.selectWorkspace(tab.id, workspace.id);
        }
        if (options.navigate) {
            this.navigateToTab(tab.id);
        }
        return { ok: true };
    }

    private activateExistingTab(tabId: string): void {
        if (!this.canAccessTab(tabId)) {
            this.redirectToApps();
            return;
        }
        if (!this.tabExists(tabId)) {
            this.redirectToDefault();
            return;
        }
        this.state.setActiveTab(tabId);
    }

    private activateAppRoute(slug: string): void {
        const openTab = this.openTabs().find((tab) => tab.slug === slug);
        if (openTab) {
            this.state.setActiveTab(openTab.id);
            return;
        }
        const card = this.appCatalog
            .cards()
            .find((candidate) => candidate.slug === slug);
        if (!card) {
            this.redirectToDefault();
            return;
        }
        const decision = this.access.appDecision(card.id);
        if (decision.level === "hidden" || decision.level === "locked") {
            this.redirectToDefault();
            return;
        }
        const result = this.openAppInternal(card.id, { navigate: false });
        if (!result.ok) {
            this.redirectToDefault();
        }
    }

    private navigateToTab(tabId: string): void {
        const tab = this.openTabs().find((item) => item.id === tabId);
        this.navigateToPath(
            this.routes.pathForTab(tab, tabId, this.appsView()),
        );
    }

    private navigateToPath(
        path: string,
        options?: { readonly replaceUrl?: boolean },
    ): void {
        if (this.router.url === path) {
            return;
        }
        void this.router.navigateByUrl(path, options);
    }

    private redirectToDefault(): void {
        const defaultPath = this.routes.pathForTab(
            undefined,
            APPS_TAB_ID,
            DEFAULT_APPS_VIEW,
        );
        if (this.router.url !== defaultPath) {
            this.navigateToPath(defaultPath, { replaceUrl: true });
            return;
        }
        this.state.setActiveTab(APPS_TAB_ID);
    }

    private redirectToApps(): void {
        this.state.setAppsView(DEFAULT_APPS_VIEW);
        this.state.setActiveTab(APPS_TAB_ID);
        this.navigateToPath(this.routes.pathForAppsView(DEFAULT_APPS_VIEW), {
            replaceUrl: true,
        });
    }

    private canAccessTab(tabId: string): boolean {
        return !isAdminOnlyTab(tabId) || this.access.isWorkspaceAdmin();
    }

    private tabExists(tabId: string): boolean {
        return (
            isShellFixedTabId(tabId) ||
            this.openTabs().some((tab) => tab.id === tabId)
        );
    }

    private lockedResult(): ShellNavigationResult {
        return { ok: false, reason: NAVIGATION_LOCKED_REASON };
    }
}
