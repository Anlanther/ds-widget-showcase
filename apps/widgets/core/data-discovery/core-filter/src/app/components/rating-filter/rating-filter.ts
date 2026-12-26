import { Component, input, output } from "@angular/core";
import { DsToggle } from "@design-system/forms";
import { DsInline } from "@design-system/layout";
import { CORE_RATING_OPTIONS } from "../../constants/core-filter-options.constants";
import type {
    CoreRatingLetter,
    CoreRatingValue,
} from "../../models/core-filter-option.model";

@Component({
    selector: "app-core-rating-filter",
    imports: [DsInline, DsToggle],
    templateUrl: "./rating-filter.html",
    styleUrl: "./rating-filter.scss",
})
export class CoreRatingFilter {
    readonly value = input.required<CoreRatingValue>();
    readonly valueChange = output<CoreRatingValue>();

    protected readonly options = CORE_RATING_OPTIONS;

    protected setRating(letter: CoreRatingLetter, checked: boolean): void {
        this.valueChange.emit({ ...this.value(), [letter]: checked });
    }
}
