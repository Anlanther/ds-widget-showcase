import { Component, input, output, signal } from "@angular/core";
import { DsDialog } from "@design-system/overlays";
import { DsButton } from "@design-system/ui";

@Component({
    selector: "app-widget-dialog-close-confirm",
    imports: [DsDialog, DsButton],
    template: `
        <ds-dialog
            [open]="open()"
            (openChange)="onOpenChange($event)"
            (closed)="onClosed()"
            heading="Close dialog?"
            [description]="
                'Close ' + title() + '? Any unsaved changes may be lost.'
            "
        >
            <div
                dsDialogFooter
                style="display: flex; gap: var(--ds-space-2);"
            >
                <ds-button
                    variant="secondary"
                    data-test="wdialog-confirm-cancel"
                    (clicked)="cancel()"
                >
                    Cancel
                </ds-button>
                <ds-button
                    variant="danger"
                    data-test="wdialog-confirm-close"
                    (clicked)="confirm()"
                >
                    Close
                </ds-button>
            </div>
        </ds-dialog>
    `,
})
export class WidgetDialogCloseConfirm {
    readonly title = input.required<string>();
    readonly cancelled = output<void>();
    readonly confirmed = output<void>();

    protected readonly open = signal(true, {
        debugName: "widgetDialogCloseConfirm.open",
    });

    private resolved = false;

    protected onOpenChange(open: boolean): void {
        if (!open) {
            this.open.set(false);
        }
    }

    protected cancel(): void {
        if (this.resolved) {
            return;
        }
        this.resolved = true;
        this.open.set(false);
        this.cancelled.emit();
    }

    protected confirm(): void {
        if (this.resolved) {
            return;
        }
        this.resolved = true;
        this.open.set(false);
        this.confirmed.emit();
    }

    protected onClosed(): void {
        if (this.resolved) {
            return;
        }
        this.resolved = true;
        this.open.set(false);
        this.cancelled.emit();
    }
}
