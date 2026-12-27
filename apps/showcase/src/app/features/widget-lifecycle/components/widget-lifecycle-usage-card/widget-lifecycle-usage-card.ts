import { Component, input } from "@angular/core";
import { DsCard, DsDefinitionItem, DsDefinitionList } from "@design-system/ui";
import { DsDatePipe } from "@design-system/pipes";
import type { WidgetUsageSummary } from "../../models/widget-lifecycle.model";

@Component({
    selector: "app-widget-lifecycle-usage-card",
    imports: [DsCard, DsDatePipe, DsDefinitionItem, DsDefinitionList],
    templateUrl: "./widget-lifecycle-usage-card.html",
    styleUrl: "../shared/widget-lifecycle-card.scss",
})
export class WidgetLifecycleUsageCard {
    readonly usage = input.required<WidgetUsageSummary>();
    readonly environment = input.required<string>();
}
