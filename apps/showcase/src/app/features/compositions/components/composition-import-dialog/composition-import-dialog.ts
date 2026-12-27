import { Component, input, linkedSignal, model, output } from "@angular/core";
import { DsBanner, DsButton } from "@design-system/ui";
import { DsInput } from "@design-system/forms";
import { DsStack } from "@design-system/layout";
import { DsDialog, DsDialogFooter } from "@design-system/overlays";
import { workflowIdFromExportDocument } from "../../models/composition-document";
import type { CompositionDefinition } from "../../models/composition.model";

export interface CompositionImportSubmission {
    readonly document: unknown;
    readonly expectedRevision: number;
}

@Component({
    selector: "app-composition-import-dialog",
    imports: [DsBanner, DsButton, DsDialog, DsDialogFooter, DsInput, DsStack],
    templateUrl: "./composition-import-dialog.html",
    styleUrl: "./composition-import-dialog.scss",
})
export class CompositionImportDialog {
    readonly open = model(false);
    readonly compositions = input<readonly CompositionDefinition[]>([]);
    readonly submitImport = output<CompositionImportSubmission>();

    protected readonly text = linkedSignal<boolean, string>({
        source: this.open,
        computation: () => "",
        debugName: "compositionImportDialog.text",
    });
    protected readonly error = linkedSignal<boolean, string | null>({
        source: this.open,
        computation: () => null,
        debugName: "compositionImportDialog.error",
    });
    protected readonly expectedRevision = linkedSignal<boolean, number>({
        source: this.open,
        computation: () => 0,
        debugName: "compositionImportDialog.expectedRevision",
    });

    protected onOpenChange(open: boolean): void {
        this.open.set(open);
    }

    protected onTextChange(value: string): void {
        this.text.set(value);
    }

    protected onExpectedRevisionChange(value: string): void {
        const parsed = Number.parseInt(value, 10);
        if (Number.isFinite(parsed) && parsed >= 0) {
            this.expectedRevision.set(parsed);
        }
    }

    protected onSubmit(): void {
        let parsed: unknown;
        try {
            parsed = JSON.parse(this.text());
        } catch {
            this.error.set("Paste valid JSON from a composition export.");
            return;
        }
        const workflowId = workflowIdFromExportDocument(parsed);
        if (!workflowId) {
            this.error.set(
                "The export document must include a workflowId in its definition.",
            );
            return;
        }
        const existing = this.compositions().find(
            (definition) => definition.workflowId === workflowId,
        );
        const expectedRevision =
            this.expectedRevision() || existing?.revision || 0;
        this.error.set(null);
        this.submitImport.emit({
            document: parsed,
            expectedRevision,
        });
        this.open.set(false);
    }

    protected onCancel(): void {
        this.open.set(false);
    }
}
