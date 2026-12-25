import type { TextInteropMessageType } from "@interop/interop";

export interface SendMessageState {
    readonly type: TextInteropMessageType;
    readonly text: string;
}
