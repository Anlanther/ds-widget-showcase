import type { AppCardItem } from "../../features/apps/models/app-card.model";
import type { AppsView } from "../../features/apps/models/apps-view.model";
import type { ShellTab } from "../models/shell-tab.model";
import { createAppTab } from "../utils/app-tab";
import { sameTab } from "./shell-tab-comparison";
import type { ShellRoute } from "../utils/shell-routes";

export interface ShellTabReconcileResult {
    readonly changed: boolean;
    readonly nextTabs: readonly ShellTab[];
    readonly removedActiveIndex: number;
    readonly removedTabIds: readonly string[];
}

export function reconcileShellTabs(
    currentTabs: readonly ShellTab[],
    cards: ReadonlyMap<string, AppCardItem>,
    activeTabId: string,
): ShellTabReconcileResult {
    let changed = false;
    let removedActiveIndex = -1;
    const removedTabIds: string[] = [];
    const nextTabs: ShellTab[] = [];
    currentTabs.forEach((tab, index) => {
        if (!tab.id.startsWith("app:")) {
            nextTabs.push(tab);
            return;
        }
        const appId = tab.id.slice("app:".length);
        const card = cards.get(appId);
        if (!card) {
            changed = true;
            removedTabIds.push(tab.id);
            if (activeTabId === tab.id) {
                removedActiveIndex = index;
            }
            return;
        }
        const updated = createAppTab(card);
        if (!sameTab(tab, updated)) {
            changed = true;
        }
        nextTabs.push(updated);
    });
    return { changed, nextTabs, removedActiveIndex, removedTabIds };
}

export function isRouteForActivePage({
    route,
    activeTabId,
    appsView,
    openTabs,
    defaultTabId,
    appsTabId,
    compositionsTabId,
    widgetLifecycleTabId,
}: {
    readonly route: ShellRoute;
    readonly activeTabId: string;
    readonly appsView: AppsView;
    readonly openTabs: readonly ShellTab[];
    readonly defaultTabId: string;
    readonly appsTabId: string;
    readonly compositionsTabId: string;
    readonly widgetLifecycleTabId: string;
}): boolean {
    switch (route.kind) {
        case "default":
            return activeTabId === defaultTabId;
        case "apps":
            return activeTabId === appsTabId && appsView === route.view;
        case "compositions":
            return activeTabId === compositionsTabId;
        case "widget-lifecycle":
            return activeTabId === widgetLifecycleTabId;
        case "workspace": {
            const tab = openTabs.find(
                (candidate) => candidate.id === route.tabId,
            );
            return activeTabId === route.tabId && Boolean(tab) && !tab?.slug;
        }
        case "app": {
            const tab = openTabs.find(
                (candidate) => candidate.slug === route.slug,
            );
            return Boolean(tab) && tab?.id === activeTabId;
        }
        default:
            return false;
    }
}
