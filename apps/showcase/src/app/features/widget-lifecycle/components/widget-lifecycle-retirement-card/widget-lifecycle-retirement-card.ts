import { Component, input } from "@angular/core";
import { DsBadge, DsCard } from "@design-system/ui";

@Component({
    selector: "app-widget-lifecycle-retirement-card",
    imports: [DsBadge, DsCard],
    templateUrl: "./widget-lifecycle-retirement-card.html",
    styleUrl: "../shared/widget-lifecycle-card.scss",
})
export class WidgetLifecycleRetirementCard {
    readonly blockers = input.required<readonly string[]>();
    readonly readiness = input.required<string>();
}
