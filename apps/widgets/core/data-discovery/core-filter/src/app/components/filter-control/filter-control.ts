import { Component, inject, input } from "@angular/core";
import type { CoreActiveFilterEntry } from "../../models/core-filter-option.model";
import { CoreFilterStore } from "../../state/core-filter.store";
import { CoreCompanyFilter } from "../company-filter/company-filter";
import { CoreCountryFilter } from "../country-filter/country-filter";
import { CoreDateFilter } from "../date-filter/date-filter";
import { CoreIndustryFilter } from "../industry-filter/industry-filter";
import { CoreRatingFilter } from "../rating-filter/rating-filter";

@Component({
    selector: "app-core-filter-control",
    imports: [
        CoreCompanyFilter,
        CoreCountryFilter,
        CoreDateFilter,
        CoreIndustryFilter,
        CoreRatingFilter,
    ],
    templateUrl: "./filter-control.html",
    styleUrl: "./filter-control.scss",
})
export class CoreFilterControl {
    readonly entry = input.required<CoreActiveFilterEntry>();
    readonly showLabels = input<boolean>(true);

    protected readonly store = inject(CoreFilterStore);
}
