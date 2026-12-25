import type {
    InteropMessageSender,
    InteropMessageType,
} from "@interop/interop";

export interface LoggedWidgetMessage {
    readonly id: number;
    readonly type: InteropMessageType;
    readonly text: string;
    readonly sender: InteropMessageSender;
    readonly sentAt: number;
}
