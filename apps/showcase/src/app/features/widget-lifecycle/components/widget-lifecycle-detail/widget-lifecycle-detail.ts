import { Component, computed, input, output } from "@angular/core";
import { DsBadge } from "@design-system/ui";
import { DsGridList, DsGridTile, DsInline } from "@design-system/layout";
import type { ConsolidationCandidate } from "../../models/widget-lifecycle-analysis";
import type {
    WidgetLifecycleEntry,
    WidgetLifecycleGroup,
    WidgetLifecycleStatus,
} from "../../models/widget-lifecycle.model";
import {
    lifecycleGroupName,
    lifecycleReadinessLabel,
    lifecycleReviewOverdue,
    lifecycleStatusBadge,
} from "../../models/widget-lifecycle-presenters";
import { WidgetLifecycleAdoptionCard } from "../widget-lifecycle-adoption-card/widget-lifecycle-adoption-card";
import { WidgetLifecycleConsolidationCard } from "../widget-lifecycle-consolidation-card/widget-lifecycle-consolidation-card";
import { WidgetLifecycleLifecycleCard } from "../widget-lifecycle-lifecycle-card/widget-lifecycle-lifecycle-card";
import { WidgetLifecycleOwnershipCard } from "../widget-lifecycle-ownership-card/widget-lifecycle-ownership-card";
import { WidgetLifecycleRetirementCard } from "../widget-lifecycle-retirement-card/widget-lifecycle-retirement-card";
import { WidgetLifecycleUsageCard } from "../widget-lifecycle-usage-card/widget-lifecycle-usage-card";

@Component({
    selector: "app-widget-lifecycle-detail",
    imports: [
        DsBadge,
        DsGridList,
        DsGridTile,
        DsInline,
        WidgetLifecycleAdoptionCard,
        WidgetLifecycleConsolidationCard,
        WidgetLifecycleLifecycleCard,
        WidgetLifecycleOwnershipCard,
        WidgetLifecycleRetirementCard,
        WidgetLifecycleUsageCard,
    ],
    templateUrl: "./widget-lifecycle-detail.html",
    styleUrl: "./widget-lifecycle-detail.scss",
})
export class WidgetLifecycleDetail {
    readonly widget = input<WidgetLifecycleEntry | undefined>(undefined);
    readonly groups =
        input.required<
            Readonly<Record<string, readonly WidgetLifecycleGroup[]>>
        >();
    readonly environment = input.required<string>();
    readonly candidates = input.required<readonly ConsolidationCandidate[]>();

    readonly widgetSelected = output<string>();

    protected readonly readiness = computed(() => {
        const widget = this.widget();
        return widget ? lifecycleReadinessLabel(widget) : "";
    });

    protected groupName(widget: WidgetLifecycleEntry): string {
        return lifecycleGroupName(widget, this.groups());
    }

    protected statusBadge(status: WidgetLifecycleStatus) {
        return lifecycleStatusBadge(status);
    }

    protected reviewOverdue(widget: WidgetLifecycleEntry): boolean {
        return lifecycleReviewOverdue(widget);
    }
}
