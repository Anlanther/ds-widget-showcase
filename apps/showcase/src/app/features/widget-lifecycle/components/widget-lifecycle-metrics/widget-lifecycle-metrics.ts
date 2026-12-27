import { Component, input } from "@angular/core";
import { DsCard } from "@design-system/ui";
import { DsGridList, DsGridTile, DsStack } from "@design-system/layout";
import type { WidgetLifecycleSummary } from "../../models/widget-lifecycle.model";

@Component({
    selector: "app-widget-lifecycle-metrics",
    imports: [DsCard, DsGridList, DsGridTile, DsStack],
    templateUrl: "./widget-lifecycle-metrics.html",
    styleUrl: "./widget-lifecycle-metrics.scss",
})
export class WidgetLifecycleMetrics {
    readonly summary = input<WidgetLifecycleSummary | undefined>(undefined);
}
