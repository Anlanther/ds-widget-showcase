import { Component, input } from "@angular/core";
import { DsKeyMetric, DsKeyMetrics } from "@design-system/ui";
import type { WidgetLifecycleSummary } from "../../models/widget-lifecycle.model";

@Component({
    selector: "app-widget-lifecycle-metrics",
    imports: [DsKeyMetrics, DsKeyMetric],
    templateUrl: "./widget-lifecycle-metrics.html",
})
export class WidgetLifecycleMetrics {
    readonly summary = input<WidgetLifecycleSummary | undefined>(undefined);
}
