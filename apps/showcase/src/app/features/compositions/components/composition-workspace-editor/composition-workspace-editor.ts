import { Component, input, output } from "@angular/core";
import { DsChipList } from "@design-system/forms";
import type { DsChipListValue, DsChipOption } from "@design-system/forms";
import type { DsSelectOption } from "@design-system/forms";
import { CompositionLinkList } from "../composition-link-list/composition-link-list";
import { CompositionPlacementList } from "../composition-placement-list/composition-placement-list";
import type {
    CatalogueSearchEntry,
    CompositionLink,
    CompositionPlacement,
    CompositionWorkspace,
} from "../../models/composition.model";

@Component({
    selector: "app-composition-workspace-editor",
    imports: [CompositionLinkList, CompositionPlacementList, DsChipList],
    templateUrl: "./composition-workspace-editor.html",
    styleUrl: "./composition-workspace-editor.scss",
})
export class CompositionWorkspaceEditor {
    readonly workspaceOptions = input.required<readonly DsChipOption[]>();
    readonly activeWorkspaceId = input.required<string>();
    readonly activeWorkspace = input<CompositionWorkspace | undefined>(
        undefined,
    );
    readonly placementWidgetOptions =
        input.required<readonly DsSelectOption[]>();
    readonly catalogueEntries =
        input.required<readonly CatalogueSearchEntry[]>();

    readonly workspaceSelected = output<string>();
    readonly placementRemoved = output<string>();
    readonly placementsChanged = output<readonly CompositionPlacement[]>();
    readonly requiredLinksChanged = output<readonly CompositionLink[]>();

    protected onWorkspaceSelect(value: DsChipListValue): void {
        const selected = Array.isArray(value) ? value[0] : value;
        if (typeof selected === "string") {
            this.workspaceSelected.emit(selected);
        }
    }
}
