import { Component, input, output } from "@angular/core";
import { DsDatepicker } from "@design-system/pickers";
import type { DsDatepickerValue } from "@design-system/pickers";

@Component({
    selector: "app-core-date-filter",
    imports: [DsDatepicker],
    templateUrl: "./date-filter.html",
    styleUrl: "./date-filter.scss",
})
export class CoreDateFilter {
    readonly value = input.required<string | null>();
    readonly label = input<string | undefined>("Date");
    readonly valueChange = output<string | null>();

    protected readonly ariaName = "Date";

    protected onValueChange(value: DsDatepickerValue): void {
        this.valueChange.emit(typeof value === "string" ? value : null);
    }
}
