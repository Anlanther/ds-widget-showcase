import {
    ChangeDetectionStrategy,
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

@Component({
    selector: "ds-accordion",
    changeDetection: ChangeDetectionStrategy.OnPush,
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

    readonly multi = input<boolean>(false);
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
