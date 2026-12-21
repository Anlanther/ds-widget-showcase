import type { InteropMessageType } from "@interop/interop";

export interface SendMessageState {
    readonly type: InteropMessageType;
    readonly text: string;
}
