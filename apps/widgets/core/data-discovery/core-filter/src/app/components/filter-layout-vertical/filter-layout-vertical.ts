import { Component, inject } from "@angular/core";
import {
    DsAccordion,
    DsExpansionPanel,
    DsExpansionPanelAction,
} from "@design-system/disclosure";
import { DsIconButton } from "@design-system/ui";
import { CoreFilterStore } from "../../state/core-filter.store";
import { CoreFilterControl } from "../filter-control/filter-control";

@Component({
    selector: "app-core-filter-layout-vertical",
    imports: [
        CoreFilterControl,
        DsAccordion,
        DsExpansionPanel,
        DsExpansionPanelAction,
        DsIconButton,
    ],
    templateUrl: "./filter-layout-vertical.html",
    styleUrl: "./filter-layout-vertical.scss",
})
export class CoreFilterLayoutVertical {
    protected readonly store = inject(CoreFilterStore);

    protected removeFilterLabel(displayName: string): string {
        return `Remove ${displayName} filter`;
    }
}
