import {
    Component,
    contentChildren,
    forwardRef,
    input,
} from "@angular/core";
import { DsSize } from "@design-system/tokens";
import { DsExpansionPanel } from "../expansion-panel/expansion-panel";
import {
    DS_ACCORDION,
    DsAccordionCoordinator,
} from "./accordion.token";

/** Container that coordinates the expanded state of projected expansion panels. */
@Component({
    selector: "ds-accordion",
    providers: [
        {
            provide: DS_ACCORDION,
            useExisting: forwardRef(() => DsAccordion),
        },
    ],
    templateUrl: "./accordion.html",
    styleUrl: "./accordion.scss",
    host: {
        "[attr.data-ds-density]": "size() ?? null",
    },
})
export class DsAccordion implements DsAccordionCoordinator {
    private readonly panels = contentChildren(DsExpansionPanel);

    /** Allows multiple panels to be expanded at once; when false, expanding a panel collapses other panels. */
    readonly multi = input<boolean>(false);
    /** Inherits the surrounding density when omitted; set sm, md, or lg to apply a local density scale. */
    readonly size = input<DsSize | undefined>(undefined);

    isMulti(): boolean {
        return this.multi();
    }

    onPanelExpanded(panel: unknown): void {
        if (this.isMulti()) {
            return;
        }
        for (const other of this.panels()) {
            if (other !== panel && other.expanded()) {
                other.expanded.set(false);
            }
        }
    }
}
