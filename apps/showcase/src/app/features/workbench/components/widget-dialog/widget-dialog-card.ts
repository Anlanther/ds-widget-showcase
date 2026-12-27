import { Component, DestroyRef, inject, input } from "@angular/core";
import { DsDialog } from "@design-system/overlays";
import type { DsDialogSize } from "@design-system/overlays";
import type { WidgetAction } from "@shared-state/shared-state";
import { RemoteWidget } from "../remote-widget/remote-widget";
import type { WidgetDialogInstance } from "../../state/widget-dialog/widget-dialog.model";
import {
    WIDGET_DIALOG_MIN_HEIGHT,
    WIDGET_DIALOG_MIN_WIDTH,
} from "../../state/widget-dialog/widget-dialog.model";
import { WidgetDialogStore } from "../../state/widget-dialog/widget-dialog.store";

@Component({
    selector: "app-widget-dialog-card",
    imports: [DsDialog, RemoteWidget],
    template: `
        <ds-dialog
            [open]="true"
            [heading]="instance().title"
            [resizable]="true"
            [maximizable]="true"
            [fill]="true"
            [initialWidth]="instance().width"
            [initialHeight]="instance().height"
            [minWidth]="minWidth"
            [minHeight]="minHeight"
            [maximized]="instance().maximized"
            (maximizedChange)="onMaximizedChange($event)"
            (resized)="onResized($event)"
            (closed)="onClosed()"
        >
            <div class="widget-dialog__content" data-test="wdialog-content">
                <app-remote-widget
                    class="widget-dialog__widget"
                    [type]="instance().widgetType"
                    [widget]="instance().widget"
                    [workspaceId]="instance().workspaceId"
                    [appId]="instance().appId"
                    [manageable]="false"
                    [collapsible]="false"
                    [dialog]="instance().dialog"
                    (action)="onAction($event)"
                />
            </div>
        </ds-dialog>
    `,
    styles: `
        :host {
            display: contents;
        }

        .widget-dialog__content {
            display: flex;
            flex-direction: column;
            width: 100%;
            height: 100%;
            min-width: 0;
            min-height: 0;
        }

        .widget-dialog__widget {
            flex: 1 1 auto;
            min-height: 0;
        }
    `,
})
export class WidgetDialogCard {
    private readonly dialogs = inject(WidgetDialogStore);

    readonly instance = input.required<WidgetDialogInstance>();

    protected readonly minWidth = WIDGET_DIALOG_MIN_WIDTH;
    protected readonly minHeight = WIDGET_DIALOG_MIN_HEIGHT;

    constructor() {
        inject(DestroyRef).onDestroy(() => {
            const instance = this.instance();
            queueMicrotask(() => this.dialogs.finalize(instance));
        });
    }

    protected onClosed(): void {
        this.dialogs.close(this.instance().id);
    }

    protected onResized(size: DsDialogSize): void {
        this.dialogs.onResized(this.instance().id, size);
    }

    protected onMaximizedChange(maximized: boolean): void {
        this.dialogs.onMaximizedChange(this.instance().id, maximized);
    }

    protected onAction(action: WidgetAction): void {
        this.dialogs.onWidgetAction(this.instance().id, action);
    }
}
