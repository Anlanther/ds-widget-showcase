import type {
    ChatAttachment,
    ChatSource,
    ChatSourceStreamEvent,
    ChatStreamEvent,
    ChatToolCall,
} from "@chat-service/chat-service";
import type { WkChatMessage } from "@widget-kit/chat";

export function createUserMessage(
    id: string,
    content: string,
    createdAt: string,
    attachments: readonly ChatAttachment[],
): WkChatMessage {
    return {
        id,
        role: "user",
        content,
        createdAt,
        status: "complete",
        ...(attachments.length > 0 ? { attachments } : {}),
    };
}

export function createStreamingAssistantMessage(
    id: string,
    createdAt: string,
): WkChatMessage {
    return {
        id,
        role: "assistant",
        content: "",
        createdAt,
        status: "streaming",
    };
}

export function restartAssistantMessage(message: WkChatMessage): WkChatMessage {
    return {
        id: message.id,
        role: "assistant",
        content: "",
        createdAt: message.createdAt,
        status: "streaming",
    };
}

export function applyChatStreamEvent(
    message: WkChatMessage,
    event: ChatStreamEvent,
): WkChatMessage {
    switch (event.type) {
        case "text-delta":
            return { ...message, content: message.content + event.delta };
        case "reasoning-delta":
            return {
                ...message,
                reasoning: (message.reasoning ?? "") + event.delta,
            };
        case "tool-start":
            return {
                ...message,
                toolCalls: [
                    ...(message.toolCalls ?? []),
                    { id: event.id, name: event.name, status: "running" },
                ],
            };
        case "tool-result":
            return applyToolResult(message, event);
        case "source":
            return applySource(message, event);
        case "done":
        case "error":
            return message;
    }
}

function applyToolResult(
    message: WkChatMessage,
    event: Extract<ChatStreamEvent, { readonly type: "tool-result" }>,
): WkChatMessage {
    const calls = message.toolCalls ?? [];
    const status = event.status ?? "complete";
    if (calls.some((call) => call.id === event.id)) {
        return {
            ...message,
            toolCalls: calls.map((call) =>
                call.id === event.id
                    ? { ...call, status, result: event.result }
                    : call,
            ),
        };
    }
    return {
        ...message,
        toolCalls: [
            ...calls,
            {
                id: event.id,
                name: event.name,
                status,
                result: event.result,
            } satisfies ChatToolCall,
        ],
    };
}

function applySource(
    message: WkChatMessage,
    event: ChatSourceStreamEvent,
): WkChatMessage {
    const sources = message.sources ?? [];
    if (sources.some((source) => source.id === event.id)) {
        return message;
    }
    return {
        ...message,
        sources: [...sources, toSource(event)],
    };
}

function toSource(event: ChatSourceStreamEvent): ChatSource {
    return {
        id: event.id,
        title: event.title,
        ...(event.url ? { url: event.url } : {}),
        ...(event.kind ? { kind: event.kind } : {}),
        ...(event.snippet ? { snippet: event.snippet } : {}),
        ...(event.page !== undefined ? { page: event.page } : {}),
        ...(event.section ? { section: event.section } : {}),
        ...(event.publishedAt ? { publishedAt: event.publishedAt } : {}),
    };
}
