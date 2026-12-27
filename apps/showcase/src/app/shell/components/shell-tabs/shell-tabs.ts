import { Component, computed, input, output } from "@angular/core";
import { DsTabItem, DsTabs } from "@design-system/navigation";
import {
    SHELL_FIXED_TABS,
    SHELL_TAB_GROUPS,
    isAdminOnlyTab,
} from "../../constants/shell-tabs.constants";
import type { ShellTab } from "../../models/shell-tab.model";

const FIXED_TAB_ITEMS: readonly DsTabItem[] = SHELL_FIXED_TABS.map((tab) => ({
    id: tab.id,
    label: tab.label,
    icon: tab.icon,
    group: SHELL_TAB_GROUPS.fixed,
    testId: `shell-tab-${tab.id}`,
}));

@Component({
    selector: "app-shell-tabs",
    imports: [DsTabs],
    templateUrl: "./shell-tabs.html",
    styleUrl: "./shell-tabs.scss",
})
export class ShellTabs {
    readonly openTabs = input.required<readonly ShellTab[]>();
    readonly activeId = input.required<string>();
    readonly showAdminTabs = input<boolean>(false);
    readonly activeIdChange = output<string | null>();
    readonly tabClose = output<string>();

    protected readonly tabItems = computed<readonly DsTabItem[]>(
        () => [
            ...FIXED_TAB_ITEMS.filter(
                (tab) => this.showAdminTabs() || !isAdminOnlyTab(tab.id),
            ),
            ...this.openTabs().map((tab) => ({
                id: tab.id,
                label: tab.label,
                icon: tab.icon,
                badge: tab.badge,
                badgeVariant: tab.badgeVariant,
                closable: true,
                group: SHELL_TAB_GROUPS.workspaces,
                testId: `shell-tab-${tab.slug}`,
            })),
        ],
        { debugName: "shellTabs.items" },
    );

    protected onActiveIdChange(tabId: string | null): void {
        this.activeIdChange.emit(tabId);
    }

    protected onTabClose(tab: DsTabItem): void {
        this.tabClose.emit(tab.id);
    }
}
