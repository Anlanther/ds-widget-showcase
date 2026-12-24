import { Component, computed, input, output } from "@angular/core";
import { DsButton } from "@design-system/ui";
import { DsDialog, DsDialogFooter } from "@design-system/overlays";
import type { WorkspaceConfig } from "../../models/workbench.model";

@Component({
    selector: "app-workspace-delete-dialog",
    imports: [DsButton, DsDialog, DsDialogFooter],
    templateUrl: "./workspace-delete-dialog.html",
    styleUrl: "./workspace-delete-dialog.scss",
})
export class WorkspaceDeleteDialog {
    readonly workspace = input<WorkspaceConfig | undefined>(undefined);
    readonly dismiss = output<void>();
    readonly confirmed = output<void>();

    protected readonly description = computed(
        () =>
            `Delete ${this.workspace()?.label ?? "this workspace"}? Its widget placements and saved widget state are removed.`,
        { debugName: "workspaceDeleteDialog.description" },
    );

    protected onOpenChange(open: boolean): void {
        if (!open) {
            this.dismiss.emit();
        }
    }
}
