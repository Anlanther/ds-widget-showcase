import { Component, inject } from "@angular/core";
import { DsAutoGrid, DsAutoGridItem } from "@design-system/layout";
import { DsCard, DsIconButton } from "@design-system/ui";
import { CORE_FILTER_HORIZONTAL_SIZING } from "../../constants/core-filter-layout.constants";
import type { CoreFilterKey } from "../../models/core-filter-option.model";
import { CoreFilterStore } from "../../state/core-filter.store";
import { CoreFilterControl } from "../filter-control/filter-control";

@Component({
    selector: "app-core-filter-layout-horizontal",
    imports: [
        CoreFilterControl,
        DsAutoGrid,
        DsAutoGridItem,
        DsCard,
        DsIconButton,
    ],
    templateUrl: "./filter-layout-horizontal.html",
    styleUrl: "./filter-layout-horizontal.scss",
})
export class CoreFilterLayoutHorizontal {
    protected readonly store = inject(CoreFilterStore);

    protected minWidth(key: CoreFilterKey): string {
        return sizeCss(CORE_FILTER_HORIZONTAL_SIZING[key].minUnits);
    }

    protected maxWidth(key: CoreFilterKey): string {
        return sizeCss(CORE_FILTER_HORIZONTAL_SIZING[key].maxUnits);
    }

    protected removeFilterLabel(displayName: string): string {
        return `Remove ${displayName} filter`;
    }
}

function sizeCss(units: number): string {
    return `calc(var(--ds-size-base) * ${units})`;
}
