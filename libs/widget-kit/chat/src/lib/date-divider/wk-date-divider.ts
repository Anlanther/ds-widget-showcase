import { Component, input } from "@angular/core";
import { DsDivider } from "@design-system/layout";
import { DsDatePipe } from "@design-system/pipes";

@Component({
    selector: "wk-date-divider",
    imports: [DsDivider, DsDatePipe],
    templateUrl: "./wk-date-divider.html",
    styleUrl: "./wk-date-divider.scss",
})
export class WkDateDivider {
    readonly timestamp = input<string | undefined>(undefined);
    readonly format = input<string>("DDD");
}
