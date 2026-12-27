import { Component, input, output } from "@angular/core";
import { DsButton } from "@design-system/ui";
import { DsInput } from "@design-system/forms";
import { DsInline } from "@design-system/layout";

@Component({
    selector: "app-composition-editor-actions",
    imports: [DsButton, DsInline, DsInput],
    templateUrl: "./composition-editor-actions.html",
    styleUrl: "./composition-editor-actions.scss",
})
export class CompositionEditorActions {
    readonly isNew = input(false);
    readonly environment = input.required<string>();
    readonly canExport = input(false);
    readonly canSave = input(false);
    readonly canPublish = input(false);
    readonly saving = input(false);
    readonly publishReason = input.required<string>();

    readonly exportRequested = output<void>();
    readonly saveRequested = output<void>();
    readonly publishRequested = output<void>();
    readonly publishReasonChange = output<string>();
}
