import { Component, input, output } from "@angular/core";
import { DsIcon, DsSpinner } from "@design-system/ui";
import type { DsAutocompleteOption } from "../../autocomplete.types";

@Component({
    selector: "ds-autocomplete-panel",
    imports: [DsIcon, DsSpinner],
    templateUrl: "./autocomplete-panel.html",
    styleUrl: "./autocomplete-panel.scss",
})
export class DsAutocompletePanel {
    readonly options = input.required<readonly DsAutocompleteOption[]>();
    readonly value = input.required<string>();
    readonly activeIndex = input.required<number>();
    readonly panelId = input.required<string>();
    readonly labelledBy = input<string | null>(null);
    readonly ariaLabel = input<string | null>(null);
    readonly loading = input<boolean>(false);
    readonly loadingLabel = input<string>("Loading suggestions");
    readonly noResultsText = input<string>("No matches");
    readonly optionId = input.required<(index: number) => string>();

    readonly optionSelected = output<DsAutocompleteOption>();
    readonly optionHovered = output<number>();

    protected onOptionClick(option: DsAutocompleteOption): void {
        if (option.disabled) {
            return;
        }
        this.optionSelected.emit(option);
    }

    protected onOptionPointerEnter(
        index: number,
        option: DsAutocompleteOption,
    ): void {
        if (!option.disabled) {
            this.optionHovered.emit(index);
        }
    }
}
