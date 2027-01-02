import { Component, inject } from "@angular/core";
import { DsIconButton, DsCard } from "@design-system/ui";
import { CORE_FILTER_HORIZONTAL_SIZING } from "../../constants/core-filter-layout.constants";
import type { CoreFilterKey } from "../../models/core-filter-option.model";
import { CoreFilterStore } from "../../state/core-filter.store";
import { CoreFilterControl } from "../filter-control/filter-control";

@Component({
    selector: "app-core-filter-layout-horizontal",
    imports: [CoreFilterControl, DsCard, DsIconButton],
    templateUrl: "./filter-layout-horizontal.html",
    styleUrl: "./filter-layout-horizontal.scss",
})
export class CoreFilterLayoutHorizontal {
    protected readonly store = inject(CoreFilterStore);

    protected minUnits(key: CoreFilterKey): number {
        return CORE_FILTER_HORIZONTAL_SIZING[key].minUnits;
    }

    protected maxUnits(key: CoreFilterKey): number {
        return CORE_FILTER_HORIZONTAL_SIZING[key].maxUnits;
    }

    protected removeFilterLabel(displayName: string): string {
        return `Remove ${displayName} filter`;
    }
}
