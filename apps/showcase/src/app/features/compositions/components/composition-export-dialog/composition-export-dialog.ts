import { Component, computed, inject, input, model } from "@angular/core";
import { rxResource } from "@angular/core/rxjs-interop";
import { DsBanner, DsButton } from "@design-system/ui";
import { DsStack } from "@design-system/layout";
import { DsDialog, DsDialogFooter } from "@design-system/overlays";
import { of } from "rxjs";
import { CompositionsPersistence } from "../../state/compositions.persistence";

@Component({
    selector: "app-composition-export-dialog",
    imports: [DsBanner, DsButton, DsDialog, DsDialogFooter, DsStack],
    templateUrl: "./composition-export-dialog.html",
    styleUrl: "./composition-export-dialog.scss",
})
export class CompositionExportDialog {
    private readonly persistence = inject(CompositionsPersistence);

    readonly open = model(false);
    readonly workflowId = input<string | null>(null);

    private readonly exported = rxResource({
        params: () => ({
            open: this.open(),
            workflowId: this.workflowId() ?? "",
        }),
        stream: ({ params }) =>
            params.open && params.workflowId
                ? this.persistence.exportComposition(params.workflowId)
                : of(null),
        debugName: "compositionExportDialog.exported",
    });

    protected readonly loading = this.exported.isLoading;
    protected readonly error = computed(() => {
        const error = this.exported.error();
        if (!error) {
            return null;
        }
        return error instanceof Error
            ? error.message
            : "The composition export could not be loaded.";
    });
    protected readonly json = computed(() => {
        const document = this.exported.value();
        return document ? JSON.stringify(document, null, 2) : "";
    });

    protected onOpenChange(open: boolean): void {
        this.open.set(open);
    }

    protected onClose(): void {
        this.open.set(false);
    }
}
