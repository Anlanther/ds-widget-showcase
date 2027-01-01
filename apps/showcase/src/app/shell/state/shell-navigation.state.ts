import { computed, signal } from "@angular/core";
import type { AccessService } from "../../core/state/access.service";
import type { AppsView } from "../../features/apps/models/apps-view.model";
import { DEFAULT_APPS_VIEW } from "../../features/apps/models/apps-view.model";
import type { AppCardItem } from "../../features/apps/models/app-card.model";
import type { AppCatalogStore } from "../../features/apps/state/app-catalog/app-catalog.store";
import {
    APPS_TAB_ID,
    shellFixedTabById,
} from "../constants/shell-tabs.constants";
import { createAppTab, type ShellTab } from "../models/shell-tab.model";
import { isOpenableTabDecision } from "./shell-navigation-access";

export class ShellNavigationState {
    private readonly openAppIdsState = signal<readonly string[]>([], {
        debugName: "shellNavigation.openAppIds",
    });
    private readonly activeTabIdState = signal<string>(APPS_TAB_ID, {
        debugName: "shellNavigation.activeTabId",
    });
    private readonly appsViewState = signal<AppsView>(DEFAULT_APPS_VIEW, {
        debugName: "shellNavigation.appsView",
    });

    readonly openAppIds = this.openAppIdsState.asReadonly();
    readonly openableCardsById = computed<ReadonlyMap<string, AppCardItem>>(
        () => {
            const cards = new Map<string, AppCardItem>();
            for (const card of this.appCatalog.cards()) {
                if (isOpenableTabDecision(this.access.appDecision(card.id))) {
                    cards.set(card.id, card);
                }
            }
            return cards;
        },
        { debugName: "shellNavigation.openableCardsById" },
    );
    readonly openTabs = computed<readonly ShellTab[]>(
        () => {
            const cards = this.openableCardsById();
            const tabs: ShellTab[] = [];
            for (const appId of this.openAppIdsState()) {
                const card = cards.get(appId);
                if (card) {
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

    constructor(
        private readonly appCatalog: AppCatalogStore,
        private readonly access: AccessService,
    ) {}

    appendOpenApp(appId: string): void {
        if (this.openAppIdsState().includes(appId)) {
            return;
        }
        this.openAppIdsState.update((ids) => [...ids, appId]);
    }

    removeOpenApp(appId: string): void {
        this.openAppIdsState.update((ids) => ids.filter((id) => id !== appId));
    }

    setOpenAppIds(appIds: readonly string[]): void {
        this.openAppIdsState.set(appIds);
    }

    setActiveTab(tabId: string): void {
        if (this.activeTabIdState() === tabId) {
            return;
        }
        this.activeTabIdState.set(tabId);
    }

    setAppsView(view: AppsView): void {
        this.appsViewState.set(view);
    }
}
