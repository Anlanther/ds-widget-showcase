import type {
    WidgetMessageSender,
    WidgetMessageType,
} from "@shared-state/shared-state";

export interface LoggedWidgetMessage {
    readonly id: number;
    readonly type: WidgetMessageType;
    readonly text: string;
    readonly sender: WidgetMessageSender;
    readonly sentAt: number;
}
