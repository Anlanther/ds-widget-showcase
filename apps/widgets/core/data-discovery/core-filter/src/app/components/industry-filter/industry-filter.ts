import { Component, input, output } from "@angular/core";
import { DsAutocomplete } from "@design-system/forms";
import type { DsAutocompleteOption } from "@design-system/forms";
import { DsButton, DsSpinner } from "@design-system/ui";
import {
    CORE_FILTER_COPY,
    CORE_FILTER_OPTION_COPY,
} from "../../constants/core-filter.constants";

@Component({
    selector: "app-core-industry-filter",
    imports: [DsAutocomplete, DsButton, DsSpinner],
    templateUrl: "./industry-filter.html",
    styleUrl: "./industry-filter.scss",
})
export class CoreIndustryFilter {
    readonly value = input.required<string>();
    readonly label = input<string | undefined>("Industry");
    readonly options = input<readonly DsAutocompleteOption[]>([]);
    readonly loading = input<boolean>(false);
    readonly optionsError = input<string | null>(null);
    readonly valueChange = output<string>();
    readonly retry = output<void>();

    protected readonly ariaName = "Industry";
    protected readonly copy = CORE_FILTER_COPY;
    protected readonly optionCopy = CORE_FILTER_OPTION_COPY;

    protected onValueChange(value: string): void {
        this.valueChange.emit(value);
    }
}
