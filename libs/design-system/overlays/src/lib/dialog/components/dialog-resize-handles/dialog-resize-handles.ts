import { Component, input, output } from "@angular/core";
import {
    DsDialogResizeDirection,
    DsDialogResizeKeyEvent,
    DsDialogResizeStartEvent,
} from "../../dialog.types";

@Component({
    selector: "ds-dialog-resize-handles",
    templateUrl: "./dialog-resize-handles.html",
    styleUrl: "./dialog-resize-handles.scss",
})
export class DsDialogResizeHandles {
    readonly minWidth = input.required<number>();
    readonly minHeight = input.required<number>();
    readonly maxWidth = input.required<number>();
    readonly maxHeight = input.required<number>();
    readonly displayWidth = input.required<number>();
    readonly displayHeight = input.required<number>();
    readonly widthLabel = input.required<string>();
    readonly heightLabel = input.required<string>();
    readonly cornerLabel = input.required<string>();

    readonly resizeStart = output<DsDialogResizeStartEvent>();
    readonly resizeMove = output<PointerEvent>();
    readonly resizeEnd = output<PointerEvent>();
    readonly resizeKeydown = output<DsDialogResizeKeyEvent>();

    protected onResizeStart(
        event: PointerEvent,
        direction: DsDialogResizeDirection,
    ): void {
        const handle = event.currentTarget;
        if (handle instanceof HTMLElement) {
            this.resizeStart.emit({ event, direction, handle });
        }
    }

    protected onResizeKeydown(
        event: KeyboardEvent,
        direction: DsDialogResizeDirection,
    ): void {
        this.resizeKeydown.emit({ event, direction });
    }
}
