import { InjectionToken } from "@angular/core";
import type { Provider, Type } from "@angular/core";
import type {
    ChatRequest,
    ChatStreamEvent,
} from "@chat-service/chat-service";
import type { Observable } from "rxjs";

/**
 * Consumer-owned boundary for chat streaming.
 * The mock service implements the same shape today; a provider SDK adapter
 * can be supplied later without changing widgets or the design system.
 */
export interface ChatTransport {
    streamReply(request: ChatRequest): Observable<ChatStreamEvent>;
}

export const WK_CHAT_TRANSPORT = new InjectionToken<ChatTransport>(
    "WK_CHAT_TRANSPORT",
);

export function provideWkChatTransport(
    transport: Type<ChatTransport>,
): Provider {
    return { provide: WK_CHAT_TRANSPORT, useExisting: transport };
}
