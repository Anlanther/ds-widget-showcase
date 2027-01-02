import { Component, input, output } from "@angular/core";
import { DsAutocomplete } from "@design-system/forms";
import { CORE_INDUSTRY_OPTIONS } from "../../constants/core-filter-options.constants";

@Component({
    selector: "app-core-industry-filter",
    imports: [DsAutocomplete],
    templateUrl: "./industry-filter.html",
    styleUrl: "./industry-filter.scss",
})
export class CoreIndustryFilter {
    readonly value = input.required<string>();
    readonly label = input<string | undefined>("Industry");
    readonly valueChange = output<string>();

    protected readonly ariaName = "Industry";
    protected readonly options = CORE_INDUSTRY_OPTIONS;

    protected onValueChange(value: string): void {
        this.valueChange.emit(value);
    }
}
