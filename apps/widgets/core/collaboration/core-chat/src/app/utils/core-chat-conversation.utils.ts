import type { WkConversationSummary } from "@widget-kit/chat";
import {
    CORE_CHAT_MAX_PREVIEW_LENGTH,
    CORE_CHAT_MAX_TITLE_LENGTH,
} from "../constants/core-chat.constants";
import type { ChatConversation } from "../models/core-chat.models";

export function conversationTitleFromPrompt(prompt: string): string {
    const compact = prompt.replace(/\s+/g, " ").trim();
    if (compact.length <= CORE_CHAT_MAX_TITLE_LENGTH) {
        return compact;
    }
    return `${compact.slice(0, CORE_CHAT_MAX_TITLE_LENGTH - 3)}...`;
}

export function summarizeConversation(
    conversation: ChatConversation,
): WkConversationSummary {
    const last = conversation.messages[conversation.messages.length - 1];
    const preview = last?.content
        .replace(/\s+/g, " ")
        .trim()
        .slice(0, CORE_CHAT_MAX_PREVIEW_LENGTH);
    return {
        id: conversation.id,
        title: conversation.title,
        ...(preview ? { preview } : {}),
        updatedAt: conversation.updatedAt,
        testId: `core-chat-conversation-${conversation.id}`,
    };
}
