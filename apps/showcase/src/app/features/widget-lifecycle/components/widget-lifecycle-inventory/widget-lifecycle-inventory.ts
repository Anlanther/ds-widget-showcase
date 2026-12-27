import { Component, input, output } from "@angular/core";
import { DsBadge, DsEmptyState } from "@design-system/ui";
import {
    DsList,
    DsListItem,
    DsListItemTrailing,
} from "@design-system/navigation";
import type {
    WidgetLifecycleEntry,
    WidgetLifecycleGroup,
    WidgetLifecycleStatus,
} from "../../models/widget-lifecycle.model";
import {
    lifecycleGroupName,
    lifecycleStatusBadge,
    lifecycleUsageLabel,
} from "../../models/widget-lifecycle-presenters";

@Component({
    selector: "app-widget-lifecycle-inventory",
    imports: [DsBadge, DsEmptyState, DsList, DsListItem, DsListItemTrailing],
    templateUrl: "./widget-lifecycle-inventory.html",
    styleUrl: "./widget-lifecycle-inventory.scss",
})
export class WidgetLifecycleInventory {
    readonly loading = input(false);
    readonly hasWidgets = input(false);
    readonly filteredWidgets =
        input.required<readonly WidgetLifecycleEntry[]>();
    readonly selectedWidgetType = input<string | null>(null);
    readonly groups =
        input.required<
            Readonly<Record<string, readonly WidgetLifecycleGroup[]>>
        >();

    readonly widgetSelected = output<string>();

    protected groupName(widget: WidgetLifecycleEntry): string {
        return lifecycleGroupName(widget, this.groups());
    }

    protected statusBadge(status: WidgetLifecycleStatus) {
        return lifecycleStatusBadge(status);
    }

    protected usageLabel(widget: WidgetLifecycleEntry): string {
        return lifecycleUsageLabel(widget);
    }
}
