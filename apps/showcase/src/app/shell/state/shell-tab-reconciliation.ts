import { appTabId } from "../../core/state/app-identity";
import type { AppCardItem } from "../../features/apps/models/app-card.model";
import { APPS_TAB_ID } from "../constants/shell-tabs.constants";
import type { ShellTab } from "../models/shell-tab.model";

export interface OpenTabReconciliationPlan {
    readonly remainingAppIds: readonly string[];
    readonly removedTabIds: readonly string[];
    readonly removedActiveIndex: number;
}

export function planOpenTabReconciliation(
    openAppIds: readonly string[],
    openableCardsById: ReadonlyMap<string, AppCardItem>,
    activeTabId: string,
): OpenTabReconciliationPlan | null {
    const remainingAppIds = openAppIds.filter((id) =>
        openableCardsById.has(id),
    );
    if (remainingAppIds.length === openAppIds.length) {
        return null;
    }
    const removedTabIds = openAppIds
        .filter((id) => !openableCardsById.has(id))
        .map((id) => appTabId(id));
    const removedActiveIndex = removedTabIds.includes(activeTabId)
        ? openAppIds.findIndex((id) => appTabId(id) === activeTabId)
        : -1;
    return { remainingAppIds, removedTabIds, removedActiveIndex };
}

export function fallbackTabId(
    remainingTabs: readonly ShellTab[],
    preferredIndex: number,
): string {
    const fallback =
        remainingTabs.length > 0
            ? remainingTabs[
                  Math.min(preferredIndex, remainingTabs.length - 1)
              ]
            : undefined;
    return fallback?.id ?? APPS_TAB_ID;
}
