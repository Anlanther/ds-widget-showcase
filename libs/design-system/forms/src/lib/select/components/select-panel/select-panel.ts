import { Component, input, output } from "@angular/core";
import { DsIcon } from "@design-system/ui";
import type { DsSelectOption } from "../../select.types";
import { selectOptionId } from "../../utils/select.utils";

@Component({
    selector: "ds-select-panel",
    imports: [DsIcon],
    templateUrl: "./select-panel.html",
    styleUrl: "./select-panel.scss",
})
export class DsSelectPanel {
    readonly panelId = input.required<string>();
    readonly optionIdPrefix = input.required<string>();
    readonly labelledBy = input<string | null>(null);
    readonly ariaLabel = input<string | null>(null);
    readonly multiple = input<boolean>(false);
    readonly options = input.required<readonly DsSelectOption[]>();
    readonly selectedValues = input.required<readonly string[]>();
    readonly activeIndex = input.required<number>();
    readonly emptyText = input.required<string>();

    readonly optionSelected = output<DsSelectOption>();
    readonly optionHovered = output<number>();

    protected optionId(index: number): string {
        return selectOptionId(this.optionIdPrefix(), index);
    }

    protected isSelected(value: string): boolean {
        return this.selectedValues().includes(value);
    }

    protected onOptionClick(option: DsSelectOption): void {
        if (option.disabled) {
            return;
        }
        this.optionSelected.emit(option);
    }

    protected onOptionPointerEnter(
        index: number,
        option: DsSelectOption,
    ): void {
        if (!option.disabled) {
            this.optionHovered.emit(index);
        }
    }
}
