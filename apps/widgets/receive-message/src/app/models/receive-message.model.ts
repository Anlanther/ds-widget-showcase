import type {
    WidgetMessageSender,
    WidgetMessageType,
} from "@shared-state/shared-state";

export interface ReceivedWidgetMessage {
    readonly id: number;
    readonly type: WidgetMessageType;
    readonly text: string;
    readonly sender: WidgetMessageSender;
    readonly sentAt: number;
}

export interface ReceiveMessageState {
    readonly subscribedTypes: readonly WidgetMessageType[];
}
