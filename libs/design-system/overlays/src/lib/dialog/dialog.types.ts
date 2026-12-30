export type DsDialogRole = "dialog" | "alertdialog";
export type DsDialogDismissReason =
    "backdrop" | "close" | "escape" | "outside" | "programmatic";

export interface DsDialogSize {
    readonly width: number;
    readonly height: number;
}

export interface DsDialogPosition {
    readonly left: number;
    readonly top: number;
}

export type DsDialogResizeDirection = "east" | "south" | "corner";

export interface DsDialogResizeStartEvent {
    readonly event: PointerEvent;
    readonly direction: DsDialogResizeDirection;
    readonly handle: HTMLElement;
}

export interface DsDialogResizeKeyEvent {
    readonly event: KeyboardEvent;
    readonly direction: DsDialogResizeDirection;
}
