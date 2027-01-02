import { Component, computed, input, output } from "@angular/core";
import { FormControl, ReactiveFormsModule } from "@angular/forms";
import { DsAutocomplete, DsChip } from "@design-system/forms";
import type { DsAutocompleteOption } from "@design-system/forms";
import { DsInline, DsStack } from "@design-system/layout";
import { CORE_COMPANY_OPTIONS } from "../../constants/core-filter-options.constants";

@Component({
    selector: "app-core-company-filter",
    imports: [DsAutocomplete, DsChip, DsInline, DsStack, ReactiveFormsModule],
    templateUrl: "./company-filter.html",
    styleUrl: "./company-filter.scss",
})
export class CoreCompanyFilter {
    readonly value = input.required<readonly string[]>();
    readonly label = input<string | undefined>("Companies");
    readonly valueChange = output<readonly string[]>();

    protected readonly ariaName = "Companies";
    protected readonly searchControl = new FormControl("", {
        nonNullable: true,
    });
    protected readonly options = computed<readonly DsAutocompleteOption[]>(
        () => {
            const selected = this.value();
            return CORE_COMPANY_OPTIONS.filter(
                (option) => !selected.includes(option.value),
            );
        },
        { debugName: "coreFilterCompany.options" },
    );

    protected addCompany(option: DsAutocompleteOption): void {
        if (!this.value().includes(option.value)) {
            this.valueChange.emit([...this.value(), option.value]);
        }
        this.searchControl.setValue("");
    }

    protected removeCompany(company: string): void {
        this.valueChange.emit(this.value().filter((item) => item !== company));
    }
}
