import type { WidgetMessageType } from "@shared-state/shared-state";

export interface SendMessageState {
    readonly type: WidgetMessageType;
    readonly text: string;
}
