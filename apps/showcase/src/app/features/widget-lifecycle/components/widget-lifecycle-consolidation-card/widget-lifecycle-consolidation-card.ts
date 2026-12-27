import { Component, input, output } from "@angular/core";
import { DsCard } from "@design-system/ui";
import { DsList, DsListItem } from "@design-system/navigation";
import type { ConsolidationCandidate } from "../../models/widget-lifecycle-analysis";

@Component({
    selector: "app-widget-lifecycle-consolidation-card",
    imports: [DsCard, DsList, DsListItem],
    templateUrl: "./widget-lifecycle-consolidation-card.html",
    styleUrl: "../shared/widget-lifecycle-card.scss",
})
export class WidgetLifecycleConsolidationCard {
    readonly candidates = input.required<readonly ConsolidationCandidate[]>();
    readonly candidateSelected = output<string>();
}
