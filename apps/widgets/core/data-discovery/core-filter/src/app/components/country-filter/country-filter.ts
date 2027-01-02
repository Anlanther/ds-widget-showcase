import { Component, input, output } from "@angular/core";
import { DsSelect } from "@design-system/forms";
import type { DsSelectValue } from "@design-system/forms";
import { CORE_COUNTRY_OPTIONS } from "../../constants/core-filter-options.constants";

@Component({
    selector: "app-core-country-filter",
    imports: [DsSelect],
    templateUrl: "./country-filter.html",
    styleUrl: "./country-filter.scss",
})
export class CoreCountryFilter {
    readonly value = input.required<readonly string[]>();
    readonly label = input<string | undefined>("Countries");
    readonly valueChange = output<readonly string[]>();

    protected readonly ariaName = "Countries";
    protected readonly options = CORE_COUNTRY_OPTIONS;

    protected onValueChange(value: DsSelectValue): void {
        if (Array.isArray(value)) {
            this.valueChange.emit(
                value.filter(
                    (item): item is string => typeof item === "string",
                ),
            );
            return;
        }
        this.valueChange.emit(typeof value === "string" ? [value] : []);
    }
}
