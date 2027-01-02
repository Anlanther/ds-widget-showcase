import {
    Component,
    DestroyRef,
    computed,
    inject,
    input,
    signal,
    viewChild,
} from "@angular/core";
import {
    DsDialog,
    type DsDialogDismissReason,
    type DsDialogSize,
} from "@design-system/overlays";
import { DsMediaQueryService, dsBreakpointDownQuery } from "@design-system/ui";
import type { WidgetAction } from "@shared-state/shared-state";
import { RemoteWidget } from "../remote-widget/remote-widget";
import type { WidgetDialogInstance } from "../../state/widget-dialog/widget-dialog.model";
import {
    WIDGET_DIALOG_MIN_HEIGHT,
    WIDGET_DIALOG_MIN_WIDTH,
} from "../../state/widget-dialog/widget-dialog.model";
import { WidgetDialogStore } from "../../state/widget-dialog/widget-dialog.store";
import { WidgetDialogCloseConfirm } from "./widget-dialog-close-confirm";

@Component({
    selector: "app-widget-dialog-window",
    imports: [DsDialog, RemoteWidget, WidgetDialogCloseConfirm],
    template: `
        <ds-dialog
            [open]="true"
            [ariaLabel]="instance().title"
            [frameless]="true"
            [resizable]="true"
            [maximizable]="true"
            [fill]="true"
            [movable]="movable()"
            [initialWidth]="instance().width"
            [initialHeight]="instance().height"
            [minWidth]="minWidth"
            [minHeight]="minHeight"
            [maximized]="instance().maximized"
            [beforeClose]="beforeClose"
            (maximizedChange)="onMaximizedChange($event)"
            (resized)="onResized($event)"
            (closed)="onClosed()"
        >
            <app-remote-widget
                data-test="wdialog-content"
                frameVariant="window"
                [type]="instance().widgetType"
                [widget]="instance().widget"
                [workspaceId]="instance().workspaceId"
                [appId]="instance().appId"
                [title]="instance().title"
                [manageable]="false"
                [collapsible]="false"
                [movable]="movable()"
                [maximized]="instance().maximized"
                [canMaximize]="canMaximize()"
                [canClose]="true"
                [readOnly]="instance().readOnly"
                [features]="instance().features"
                [dialog]="instance().dialog"
                (action)="onAction($event)"
                (close)="requestClose()"
                (toggleMaximize)="onToggleMaximize()"
                (moveStart)="onMoveStart($event)"
            />
        </ds-dialog>

        @if (confirming()) {
            <app-widget-dialog-close-confirm
                [title]="instance().title"
                (cancelled)="cancelClose()"
                (confirmed)="confirmClose()"
            />
        }
    `,
    styles: `
        :host {
            display: contents;
        }
    `,
})
export class WidgetDialogWindow {
    private readonly dialogs = inject(WidgetDialogStore);
    private readonly mediaQueries = inject(DsMediaQueryService);
    private readonly dialog = viewChild(DsDialog);

    readonly instance = input.required<WidgetDialogInstance>();

    protected readonly minWidth = WIDGET_DIALOG_MIN_WIDTH;
    protected readonly minHeight = WIDGET_DIALOG_MIN_HEIGHT;
    protected readonly confirming = signal(false, {
        debugName: "widgetDialogWindow.confirming",
    });
    private readonly compact = this.mediaQueries.matches(
        dsBreakpointDownQuery("sm"),
    );
    protected readonly movable = computed(
        () => this.instance().movable && !this.compact(),
        { debugName: "widgetDialogWindow.movable" },
    );
    protected readonly canMaximize = computed(() => !this.compact(), {
        debugName: "widgetDialogWindow.canMaximize",
    });

    protected readonly beforeClose = (
        reason: DsDialogDismissReason,
    ): boolean => {
        if (reason === "programmatic" || !this.instance().confirmClose) {
            return true;
        }
        this.requestClose();
        return false;
    };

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

    protected onToggleMaximize(): void {
        this.dialogs.onMaximizedChange(
            this.instance().id,
            !this.instance().maximized,
        );
    }

    protected onMoveStart(event: PointerEvent): void {
        this.dialog()?.startMove(event);
    }

    protected onAction(action: WidgetAction): void {
        this.dialogs.onWidgetAction(this.instance().id, action);
    }

    protected requestClose(): void {
        if (!this.instance().confirmClose) {
            this.dialogs.close(this.instance().id);
            return;
        }
        if (!this.confirming()) {
            this.confirming.set(true);
        }
    }

    protected cancelClose(): void {
        this.confirming.set(false);
    }

    protected confirmClose(): void {
        this.confirming.set(false);
        this.dialogs.close(this.instance().id);
    }
}
