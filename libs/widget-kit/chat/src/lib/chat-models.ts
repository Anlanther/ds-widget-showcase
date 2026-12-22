import type {
    ChatAttachment,
    ChatRole,
    ChatSource,
    ChatToolCall,
} from "@chat-service/chat-service";

export type WkMessageFeedback = "up" | "down";

export type WkMessageStatus = "complete" | "streaming" | "interrupted" | "error";

export interface WkChatMessage {
    readonly id: string;
    readonly role: ChatRole;
    readonly content: string;
    readonly createdAt?: string;
    readonly status?: WkMessageStatus;
    readonly reasoning?: string;
    readonly toolCalls?: readonly ChatToolCall[];
    readonly sources?: readonly ChatSource[];
    readonly attachments?: readonly ChatAttachment[];
    readonly feedback?: WkMessageFeedback;
    readonly error?: string;
}

export interface WkConversationSummary {
    readonly id: string;
    readonly title: string;
    readonly preview?: string;
    readonly updatedAt?: string;
    readonly testId?: string;
}

export interface WkMessageFeedbackEvent {
    readonly messageId: string;
    readonly feedback: WkMessageFeedback;
}
