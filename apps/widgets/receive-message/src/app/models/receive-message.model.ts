import type {
    InteropMessageSender,
    InteropMessageType,
} from "@interop/interop";

export interface ReceivedWidgetMessage {
    readonly id: number;
    readonly type: InteropMessageType;
    readonly text: string;
    readonly sender: InteropMessageSender;
    readonly sentAt: number;
}

export interface ReceiveMessageState {
    readonly subscribedTypes: readonly InteropMessageType[];
    readonly messages: readonly ReceivedWidgetMessage[];
}
