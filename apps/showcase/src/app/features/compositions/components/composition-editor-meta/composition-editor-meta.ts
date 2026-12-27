import { Component, input, output } from "@angular/core";
import { DsBadge } from "@design-system/ui";
import { DsInput, DsSelect } from "@design-system/forms";
import type { DsSelectOption, DsSelectValue } from "@design-system/forms";
import { DsGridList, DsGridTile, DsInline } from "@design-system/layout";
import type {
    CompositionDefinition,
    CompositionPublication,
} from "../../models/composition.model";

@Component({
    selector: "app-composition-editor-meta",
    imports: [DsBadge, DsGridList, DsGridTile, DsInline, DsInput, DsSelect],
    templateUrl: "./composition-editor-meta.html",
    styleUrl: "./composition-editor-meta.scss",
})
export class CompositionEditorMeta {
    readonly workflowId = input.required<string>();
    readonly appId = input.required<string>();
    readonly ownerProjectId = input.required<string>();
    readonly isNew = input(false);
    readonly workflowIdError = input<string | undefined>(undefined);
    readonly appOptions = input.required<readonly DsSelectOption[]>();
    readonly ownerOptions = input.required<readonly DsSelectOption[]>();
    readonly publication = input<CompositionPublication | undefined>(undefined);
    readonly hasUnpublishedChanges = input(false);
    readonly definition = input<CompositionDefinition | undefined>(undefined);
    readonly environment = input.required<string>();

    readonly workflowIdChange = output<string>();
    readonly appChange = output<DsSelectValue>();
    readonly ownerChange = output<DsSelectValue>();
}
