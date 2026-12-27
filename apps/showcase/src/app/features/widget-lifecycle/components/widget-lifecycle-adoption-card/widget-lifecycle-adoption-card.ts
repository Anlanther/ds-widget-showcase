import { Component, input } from "@angular/core";
import { DsCard, DsDefinitionItem, DsDefinitionList } from "@design-system/ui";
import type {
    WidgetCompositionSummary,
    WidgetReleaseSummary,
    WidgetSavedUsage,
} from "../../models/widget-lifecycle.model";

@Component({
    selector: "app-widget-lifecycle-adoption-card",
    imports: [DsCard, DsDefinitionItem, DsDefinitionList],
    templateUrl: "./widget-lifecycle-adoption-card.html",
    styleUrl: "../shared/widget-lifecycle-card.scss",
})
export class WidgetLifecycleAdoptionCard {
    readonly compositions = input.required<WidgetCompositionSummary>();
    readonly saved = input.required<WidgetSavedUsage>();
    readonly release = input.required<WidgetReleaseSummary | null>();
    readonly environment = input.required<string>();
}
