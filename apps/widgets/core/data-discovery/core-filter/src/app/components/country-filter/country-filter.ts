import { Component, input, output } from "@angular/core";
import { DsSelect } from "@design-system/forms";
import type { DsSelectOption, DsSelectValue } from "@design-system/forms";
import { DsButton, DsSpinner } from "@design-system/ui";
import {
    CORE_FILTER_COPY,
    CORE_FILTER_OPTION_COPY,
} from "../../constants/core-filter.constants";

@Component({
    selector: "app-core-country-filter",
    imports: [DsButton, DsSelect, DsSpinner],
    templateUrl: "./country-filter.html",
    styleUrl: "./country-filter.scss",
})
export class CoreCountryFilter {
    readonly value = input.required<readonly string[]>();
    readonly label = input<string | undefined>("Countries");
    readonly options = input<readonly DsSelectOption[]>([]);
    readonly loading = input<boolean>(false);
    readonly optionsError = input<string | null>(null);
    readonly valueChange = output<readonly string[]>();
    readonly retry = output<void>();

    protected readonly ariaName = "Countries";
    protected readonly copy = CORE_FILTER_COPY;
    protected readonly optionCopy = CORE_FILTER_OPTION_COPY;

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
