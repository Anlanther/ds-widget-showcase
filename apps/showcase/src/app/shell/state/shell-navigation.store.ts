import { Injectable, computed, inject, signal } from "@angular/core";
import { Router } from "@angular/router";
import { WidgetCatalog } from "../../core/federation/widget-catalog";
import { AccessService } from "../../core/state/access.service";
import {
    NAVIGATION_LOCKED_REASON,
    NavigationLockService,
} from "../../core/state/navigation-lock.service";
import type { AppCardItem } from "../../features/apps/models/app-card.model";
import type { AppsView } from "../../features/apps/models/apps-view.model";
import { DEFAULT_APPS_VIEW } from "../../features/apps/models/apps-view.model";
import { AppCatalogStore } from "../../features/apps/state/app-catalog/app-catalog.store";

import { WORKSPACE_TABS } from "../../features/workbench/constants/workspace-tabs.constants";
import { WorkbenchStore } from "../../features/workbench/state/workbench/workbench.store";
import { WorkspaceSelectionStore } from "../../features/workbench/state/workspace-selection/workspace-selection.store";
import {
    APPS_TAB_ID,
    COMPOSITIONS_TAB_ID,
    WIDGET_LIFECYCLE_TAB_ID,
    isAdminOnlyTab,
} from "../constants/shell-tabs.constants";
import type { ShellTab } from "../models/shell-tab.model";
import { appTabId, createAppTab } from "../utils/app-tab";
import {
    parseShellRoute,
    routePathForAppsView,
    routePathForTab,
} from "../utils/shell-routes";
import type { ShellRoute } from "../utils/shell-routes";
import {
    isRouteForActivePage,
    reconcileShellTabs,
} from "./shell-navigation-reconcile";

export type ShellNavigationResult =
    { readonly ok: true } | { readonly ok: false; readonly reason: string };

export interface OpenAppOptions {
    readonly navigate?: boolean;
    readonly workspaceId?: string;
}

/**
 * Route-scoped shell tab and navigation state.
 * Owns open tabs, the active tab, URL reconciliation, and navigation lock
 * enforcement for user actions and host commands.
 */
@Injectable()
export class ShellNavigationStore {
    private readonly router = inject(Router);
    private readonly catalog = inject(WidgetCatalog);
    private readonly appCatalog = inject(AppCatalogStore);
    private readonly store = inject(WorkbenchStore);

    private readonly workspaceSelection = inject(WorkspaceSelectionStore);
    private readonly navigationLock = inject(NavigationLockService);
    private readonly access = inject(AccessService);
    private readonly tabs: readonly ShellTab[] = WORKSPACE_TABS;
    private readonly permanentTabIds = new Set<string>([
        APPS_TAB_ID,
        COMPOSITIONS_TAB_ID,
        WIDGET_LIFECYCLE_TAB_ID,
    ]);

    readonly defaultTabId = this.tabs[0]?.id ?? APPS_TAB_ID;
    private readonly openTabsState = signal<readonly ShellTab[]>(this.tabs, {
        debugName: "shellNavigation.openTabs",
    });
    private readonly activeTabIdState = signal<string>(this.defaultTabId, {
        debugName: "shellNavigation.activeTabId",
    });
    private readonly appsViewState = signal<AppsView>(DEFAULT_APPS_VIEW, {
        debugName: "shellNavigation.appsView",
    });

    readonly openTabs = this.openTabsState.asReadonly();
    readonly activeTabId = this.activeTabIdState.asReadonly();
    readonly appsView = this.appsViewState.asReadonly();
    readonly activeTab = computed<ShellTab | undefined>(
        () => this.openTabs().find((tab) => tab.id === this.activeTabId()),
        { debugName: "shellNavigation.activeTab" },
    );
    readonly isAppsActive = computed(() => this.activeTabId() === APPS_TAB_ID, {
        debugName: "shellNavigation.isAppsActive",
    });
    readonly isCompositionsActive = computed(
        () => this.activeTabId() === COMPOSITIONS_TAB_ID,
        { debugName: "shellNavigation.isCompositionsActive" },
    );
    readonly isWidgetLifecycleActive = computed(
        () => this.activeTabId() === WIDGET_LIFECYCLE_TAB_ID,
        { debugName: "shellNavigation.isWidgetLifecycleActive" },
    );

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
        this.activeTabIdState.set(tabId);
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
        this.activeTabIdState.set(APPS_TAB_ID);
        this.appsViewState.set(view);
        this.navigateToPath(routePathForAppsView(view));
        return { ok: true };
    }

    closeTab(tabId: string): ShellNavigationResult {
        if (this.permanentTabIds.has(tabId)) {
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
        const remaining = tabs.filter((tab) => tab.id !== tabId);
        this.openTabsState.set(remaining);
        this.workspaceSelection.clearTab(tabId);
        if (!isActive) {
            return { ok: true };
        }
        const fallback =
            remaining[Math.min(index, remaining.length - 1)] ?? null;
        const fallbackId = fallback?.id ?? APPS_TAB_ID;
        this.activeTabIdState.set(fallbackId);
        this.navigateToTab(fallbackId);
        return { ok: true };
    }

    openApp(
        card: AppCardItem,
        options: OpenAppOptions = {},
    ): ShellNavigationResult {
        if (this.navigationLock.locked()) {
            return this.lockedResult();
        }
        return this.openAppInternal(card, options);
    }

    applyRoute(url: string): ShellNavigationResult {
        const route = parseShellRoute(url);
        if (this.navigationLock.locked()) {
            return this.isRouteForActivePage(route)
                ? { ok: true }
                : this.lockedResult();
        }
        switch (route.kind) {
            case "default":
                this.activateExistingTab(this.defaultTabId);
                return { ok: true };
            case "apps":
                this.activateExistingTab(APPS_TAB_ID);
                this.appsViewState.set(route.view);
                if (route.canonicalize) {
                    this.navigateToPath(routePathForAppsView(route.view), {
                        replaceUrl: true,
                    });
                }
                return { ok: true };
            case "compositions":
                this.activateExistingTab(COMPOSITIONS_TAB_ID);
                return { ok: true };
            case "widget-lifecycle":
                this.activateExistingTab(WIDGET_LIFECYCLE_TAB_ID);
                return { ok: true };
            case "workspace":
                this.activateWorkspaceRoute(route.tabId);
                return { ok: true };
            case "app":
                this.activateAppRoute(route.slug);
                return { ok: true };
            default:
                this.redirectToDefault();
                return { ok: true };
        }
    }

    reconcileCatalog(): void {
        if (!this.appCatalog.loaded()) {
            return;
        }
        const cards = new Map(
            this.appCatalog.cards().map((card) => [card.id, card]),
        );
        const result = reconcileShellTabs(
            this.openTabs(),
            cards,
            this.activeTabId(),
        );
        if (!result.changed) {
            return;
        }
        for (const tabId of result.removedTabIds) {
            this.workspaceSelection.clearTab(tabId);
        }
        this.openTabsState.set(result.nextTabs);
        if (result.removedActiveIndex >= 0) {
            const fallback =
                result.nextTabs[
                    Math.min(
                        result.removedActiveIndex,
                        result.nextTabs.length - 1,
                    )
                ] ?? null;
            const fallbackId = fallback?.id ?? APPS_TAB_ID;
            this.activeTabIdState.set(fallbackId);
            this.navigateToTab(fallbackId);
        }
    }

    reconcileAccess(): void {
        if (this.canAccessTab(this.activeTabId())) {
            return;
        }
        this.redirectToApps();
    }

    restoreActivePageUrl(): void {
        const path = routePathForTab(
            this.activeTab(),
            this.activeTabId(),
            this.defaultTabId,
            this.appsView(),
        );
        if (this.router.url === path) {
            return;
        }
        void this.router.navigateByUrl(path, { replaceUrl: true });
    }

    ensureOpenAppWidgets(): void {
        for (const tab of this.openTabs()) {
            this.ensureAppWidgets(tab);
        }
    }

    private openAppInternal(
        card: AppCardItem,
        options: OpenAppOptions = {},
    ): ShellNavigationResult {
        const tabId = appTabId(card.id);
        const existing = this.openTabs().find((tab) => tab.id === tabId);
        const tab = existing ?? createAppTab(card);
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
        if (!existing) {
            this.openTabsState.update((tabs) => [...tabs, tab]);
        }
        this.ensureAppWidgets(tab);
        if (this.activeTabId() !== tab.id) {
            this.activeTabIdState.set(tab.id);
        }
        if (workspace) {
            this.workspaceSelection.selectWorkspace(tab.id, workspace.id);
        }
        if (options.navigate) {
            this.navigateToTab(tab.id);
        }
        return { ok: true };
    }

    private ensureAppWidgets(tab: ShellTab): void {
        for (const workspace of tab.workspaces) {
            const widgetTypes = workspace.widgetTypes;
            if (!widgetTypes?.length) {
                continue;
            }
            for (const widgetType of widgetTypes) {
                const definition = this.catalog
                    .definitions()
                    .find((item) => item.type === widgetType);
                if (definition) {
                    this.store.ensureWidgetFromDefinition(
                        workspace.id,
                        definition,
                    );
                }
            }
        }
    }

    private isRouteForActivePage(route: ShellRoute): boolean {
        return isRouteForActivePage({
            route,
            activeTabId: this.activeTabId(),
            appsView: this.appsView(),
            openTabs: this.openTabs(),
            defaultTabId: this.defaultTabId,
            appsTabId: APPS_TAB_ID,
            compositionsTabId: COMPOSITIONS_TAB_ID,
            widgetLifecycleTabId: WIDGET_LIFECYCLE_TAB_ID,
        });
    }

    private activateExistingTab(tabId: string): void {
        if (!this.canAccessTab(tabId)) {
            this.redirectToApps();
            return;
        }
        const exists =
            tabId === APPS_TAB_ID ||
            tabId === COMPOSITIONS_TAB_ID ||
            tabId === WIDGET_LIFECYCLE_TAB_ID ||
            this.openTabs().some((tab) => tab.id === tabId);
        if (!exists) {
            this.redirectToDefault();
            return;
        }
        if (this.activeTabId() !== tabId) {
            this.activeTabIdState.set(tabId);
        }
    }

    private activateWorkspaceRoute(tabId: string): void {
        const tab = this.openTabs().find((item) => item.id === tabId);
        if (!tab || tab.slug) {
            this.redirectToDefault();
            return;
        }
        if (this.activeTabId() !== tabId) {
            this.activeTabIdState.set(tabId);
        }
    }

    private activateAppRoute(slug: string): void {
        const openTab = this.openTabs().find((tab) => tab.slug === slug);
        if (openTab) {
            if (this.activeTabId() !== openTab.id) {
                this.activeTabIdState.set(openTab.id);
            }
            return;
        }
        const card = this.appCatalog
            .cards()
            .find((candidate) => candidate.slug === slug);
        if (!card) {
            this.redirectToDefault();
            return;
        }
        this.openAppInternal(card, { navigate: false });
    }

    private navigateToTab(tabId: string): void {
        const tab = this.openTabs().find((item) => item.id === tabId);
        this.navigateToPath(
            routePathForTab(tab, tabId, this.defaultTabId, this.appsView()),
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
        if (this.router.url !== "/") {
            void this.router.navigateByUrl("/", { replaceUrl: true });
            return;
        }
        this.activeTabIdState.set(this.defaultTabId);
    }

    private redirectToApps(): void {
        this.appsViewState.set(DEFAULT_APPS_VIEW);
        if (this.activeTabId() !== APPS_TAB_ID) {
            this.activeTabIdState.set(APPS_TAB_ID);
        }
        this.navigateToPath(routePathForAppsView(DEFAULT_APPS_VIEW), {
            replaceUrl: true,
        });
    }

    private canAccessTab(tabId: string): boolean {
        return !isAdminOnlyTab(tabId) || this.access.isWorkspaceAdmin();
    }

    private tabExists(tabId: string): boolean {
        return (
            this.canAccessTab(tabId) &&
            (tabId === APPS_TAB_ID ||
                tabId === COMPOSITIONS_TAB_ID ||
                tabId === WIDGET_LIFECYCLE_TAB_ID ||
                this.openTabs().some((tab) => tab.id === tabId))
        );
    }

    private lockedResult(): ShellNavigationResult {
        return { ok: false, reason: NAVIGATION_LOCKED_REASON };
    }
}
