import { Component, input } from "@angular/core";
import { DsCard, DsDefinitionItem, DsDefinitionList } from "@design-system/ui";
import type { WidgetOwnershipSummary } from "../../models/widget-lifecycle.model";

@Component({
    selector: "app-widget-lifecycle-ownership-card",
    imports: [DsCard, DsDefinitionItem, DsDefinitionList],
    templateUrl: "./widget-lifecycle-ownership-card.html",
    styleUrl: "../shared/widget-lifecycle-card.scss",
})
export class WidgetLifecycleOwnershipCard {
    readonly ownership = input.required<WidgetOwnershipSummary>();
}
