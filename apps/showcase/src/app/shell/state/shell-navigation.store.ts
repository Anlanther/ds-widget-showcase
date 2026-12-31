import {
    Injectable,
    computed,
    effect,
    inject,
    signal,
    untracked,
} from "@angular/core";
import { toSignal } from "@angular/core/rxjs-interop";
import { NavigationEnd, Router } from "@angular/router";
import { filter, map } from "rxjs";
import { WidgetCatalog } from "../../core/federation/widget-catalog";
import { AccessService } from "../../core/state/access.service";
import { appIdForTabId, appTabId } from "../../core/state/app-identity";
import {
    NAVIGATION_LOCKED_REASON,
    NavigationLockService,
} from "../../core/state/navigation-lock.service";
import { WidgetStateStore } from "../../core/state/widget-state.store";
import type { AppsView } from "../../features/apps/models/apps-view.model";
import { DEFAULT_APPS_VIEW } from "../../features/apps/models/apps-view.model";
import { AppCatalogStore } from "../../features/apps/state/app-catalog/app-catalog.store";
import { AppChannelStore } from "../../features/workbench/state/app-channel/app-channel.store";
import { WorkbenchStore } from "../../features/workbench/state/workbench/workbench.store";
import { WorkspaceSelectionStore } from "../../features/workbench/state/workspace-selection/workspace-selection.store";
import {
    APPS_TAB_ID,
    isAdminOnlyTab,
    isShellFixedTabId,
    shellFixedTabById,
} from "../constants/shell-tabs.constants";
import { createAppTab, type ShellTab } from "../models/shell-tab.model";
import { ShellRouteService } from "../services/shell-route.service";
import {
    removedShellCatalogIds,
    snapshotShellCatalogIds,
    type ShellCatalogIdSnapshot,
} from "./shell-catalog-snapshot";

export type ShellNavigationResult =
    { readonly ok: true } | { readonly ok: false; readonly reason: string };

export interface OpenAppOptions {
    readonly navigate?: boolean;
    readonly workspaceId?: string;
}

/**
 * Route-scoped shell navigation and catalog synchronization state.
 * Owns the ordered open app IDs and the active tab, derives open tabs and the
 * active fixed page from catalog and descriptors, and coordinates URL sync,
 * catalog cleanup, and widget ensuring.
 */
@Injectable()
export class ShellNavigationStore {
    private readonly router = inject(Router);
    private readonly catalog = inject(WidgetCatalog);
    private readonly appCatalog = inject(AppCatalogStore);
    private readonly store = inject(WorkbenchStore);
    private readonly widgetStateStore = inject(WidgetStateStore);
    private readonly appChannels = inject(AppChannelStore);
    private readonly workspaceSelection = inject(WorkspaceSelectionStore);
    private readonly navigationLock = inject(NavigationLockService);
    private readonly access = inject(AccessService);
    private readonly routes = inject(ShellRouteService);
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
    private readonly openAppIdsState = signal<readonly string[]>([], {
        debugName: "shellNavigation.openAppIds",
    });
    private readonly activeTabIdState = signal<string>(APPS_TAB_ID, {
        debugName: "shellNavigation.activeTabId",
    });
    private readonly appsViewState = signal<AppsView>(DEFAULT_APPS_VIEW, {
        debugName: "shellNavigation.appsView",
    });

    readonly openTabs = computed<readonly ShellTab[]>(
        () => {
            const openAppIds = this.openAppIdsState();
            if (openAppIds.length === 0) {
                return [];
            }
            const cards = new Map(
                this.appCatalog.cards().map((card) => [card.id, card]),
            );
            const tabs: ShellTab[] = [];
            for (const appId of openAppIds) {
                const card = cards.get(appId);
                if (
                    card &&
                    this.access.appDecision(card.id).level !== "locked" &&
                    this.access.appDecision(card.id).level !== "hidden"
                ) {
                    tabs.push(createAppTab(card));
                }
            }
            return tabs;
        },
        { debugName: "shellNavigation.openTabs" },
    );
    readonly activeTabId = this.activeTabIdState.asReadonly();
    readonly appsView = this.appsViewState.asReadonly();
    readonly activeTab = computed<ShellTab | undefined>(
        () => this.openTabs().find((tab) => tab.id === this.activeTabId()),
        { debugName: "shellNavigation.activeTab" },
    );
    readonly activeFixedTab = computed(
        () => shellFixedTabById(this.activeTabId()),
        { debugName: "shellNavigation.activeFixedTab" },
    );
    readonly isWorkspaceAdmin = computed(() => this.access.isWorkspaceAdmin(), {
        debugName: "shellNavigation.isWorkspaceAdmin",
    });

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
        const appId = appIdForTabId(tabId);
        this.openAppIdsState.update((ids) => ids.filter((id) => id !== appId));
        this.workspaceSelection.clearTab(tabId);
        if (!isActive) {
            return { ok: true };
        }
        const remaining = this.openTabs();
        const fallback =
            remaining.length > 0
                ? remaining[Math.min(index, remaining.length - 1)]
                : undefined;
        const fallbackId = fallback?.id ?? APPS_TAB_ID;
        this.activeTabIdState.set(fallbackId);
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
        const appDecision = this.access.appDecision(appId);
        if (appDecision.level === "hidden") {
            return {
                ok: false,
                reason:
                    appDecision.reason ?? `App "${appId}" is not available.`,
            };
        }
        if (appDecision.level === "locked") {
            return {
                ok: false,
                reason: appDecision.reason ?? `App "${appId}" is locked.`,
            };
        }
        return this.openAppInternal(appId, options);
    }

    reconcileAccess(): void {
        if (this.canAccessTab(this.activeTabId())) {
            return;
        }
        this.redirectToApps();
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
                this.appsViewState.set(DEFAULT_APPS_VIEW);
                this.navigateToPath(
                    this.routes.pathForAppsView(DEFAULT_APPS_VIEW),
                    { replaceUrl: true },
                );
                return { ok: true };
            case "fixed":
                if (route.tabId === APPS_TAB_ID) {
                    this.activateExistingTab(APPS_TAB_ID);
                    this.appsViewState.set(route.view ?? DEFAULT_APPS_VIEW);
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
            default:
                this.redirectToDefault();
                return { ok: true };
        }
    }

    private reconcileOpenTabs(): void {
        const openAppIds = this.openAppIdsState();
        if (openAppIds.length === 0) {
            return;
        }
        const cards = new Map(
            this.appCatalog
                .cards()
                .filter(
                    (card) =>
                        this.access.appDecision(card.id).level !== "locked" &&
                        this.access.appDecision(card.id).level !== "hidden",
                )
                .map((card) => [card.id, card]),
        );
        const remainingAppIds = openAppIds.filter((id) => cards.has(id));
        if (remainingAppIds.length === openAppIds.length) {
            return;
        }
        const removedTabIds = openAppIds
            .filter((id) => !cards.has(id))
            .map((id) => appTabId(id));
        const activeTabId = this.activeTabId();
        const removedActiveIndex = removedTabIds.includes(activeTabId)
            ? openAppIds.findIndex((id) => appTabId(id) === activeTabId)
            : -1;
        for (const tabId of removedTabIds) {
            this.workspaceSelection.clearTab(tabId);
        }
        this.openAppIdsState.set(remainingAppIds);
        if (removedActiveIndex < 0) {
            return;
        }
        const remainingTabs: ShellTab[] = [];
        for (const appId of remainingAppIds) {
            const card = cards.get(appId);
            if (card) {
                remainingTabs.push(createAppTab(card));
            }
        }
        const fallback =
            remainingTabs.length > 0
                ? remainingTabs[
                      Math.min(removedActiveIndex, remainingTabs.length - 1)
                  ]
                : undefined;
        const fallbackId = fallback?.id ?? APPS_TAB_ID;
        this.activeTabIdState.set(fallbackId);
        this.navigateToTab(fallbackId);
    }

    private restoreActivePageUrl(): void {
        const path = this.routes.pathForTab(
            this.activeTab(),
            this.activeTabId(),
            this.appsView(),
        );
        if (this.router.url === path) {
            return;
        }
        void this.router.navigateByUrl(path, { replaceUrl: true });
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
                        this.pruneRemovedCatalogState(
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
                const catalogData = this.catalog.data();
                const tabs = this.openTabs();
                if (!catalogData || this.store.loading()) {
                    return;
                }
                untracked(() => {
                    for (const tab of tabs) {
                        this.ensureAppWidgets(tab);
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

    private pruneRemovedCatalogState(
        previous: ShellCatalogIdSnapshot,
        current: ShellCatalogIdSnapshot,
    ): void {
        const removed = removedShellCatalogIds(previous, current);
        const access = this.access.effectiveAccess();
        for (const workspaceId of removed.workspaceIds) {
            if (access.workspaces[workspaceId]?.level === "hidden") {
                continue;
            }
            this.store.removeWorkspace(workspaceId);
            this.widgetStateStore.removeWorkspace(workspaceId);
            this.workspaceSelection.clearWorkspace(workspaceId);
        }
        for (const appId of removed.appIds) {
            if (this.access.appDecision(appId).level === "hidden") {
                continue;
            }
            this.appChannels.removeApp(appId);
        }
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
            const workspaceDecision = this.access.workspaceDecision(
                appId,
                workspace.id,
            );
            if (workspaceDecision.level === "hidden") {
                return {
                    ok: false,
                    reason:
                        workspaceDecision.reason ??
                        `Workspace "${workspace.id}" is not available.`,
                };
            }
            if (workspaceDecision.level === "locked") {
                return {
                    ok: false,
                    reason:
                        workspaceDecision.reason ??
                        `Workspace "${workspace.id}" is locked.`,
                };
            }
        }
        if (!this.openAppIdsState().includes(appId)) {
            this.openAppIdsState.update((ids) => [...ids, appId]);
        }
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

    private activateExistingTab(tabId: string): void {
        if (!this.canAccessTab(tabId)) {
            this.redirectToApps();
            return;
        }
        if (!this.tabExists(tabId)) {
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
            void this.router.navigateByUrl(defaultPath, {
                replaceUrl: true,
            });
            return;
        }
        this.activeTabIdState.set(APPS_TAB_ID);
    }

    private redirectToApps(): void {
        this.appsViewState.set(DEFAULT_APPS_VIEW);
        if (this.activeTabId() !== APPS_TAB_ID) {
            this.activeTabIdState.set(APPS_TAB_ID);
        }
        this.navigateToPath(this.routes.pathForAppsView(DEFAULT_APPS_VIEW), {
            replaceUrl: true,
        });
    }

    private canAccessTab(tabId: string): boolean {
        return !isAdminOnlyTab(tabId) || this.access.isWorkspaceAdmin();
    }

    private tabExists(tabId: string): boolean {
        return (
            this.canAccessTab(tabId) &&
            (isShellFixedTabId(tabId) ||
                this.openTabs().some((tab) => tab.id === tabId))
        );
    }

    private lockedResult(): ShellNavigationResult {
        return { ok: false, reason: NAVIGATION_LOCKED_REASON };
    }
}
