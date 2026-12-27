import { Component, input } from "@angular/core";
import { DsCard, DsDefinitionItem, DsDefinitionList } from "@design-system/ui";
import type { WidgetLifecycleState } from "../../models/widget-lifecycle.model";

@Component({
    selector: "app-widget-lifecycle-lifecycle-card",
    imports: [DsCard, DsDefinitionItem, DsDefinitionList],
    templateUrl: "./widget-lifecycle-lifecycle-card.html",
    styleUrl: "../shared/widget-lifecycle-card.scss",
})
export class WidgetLifecycleLifecycleCard {
    readonly lifecycle = input.required<WidgetLifecycleState>();
}
