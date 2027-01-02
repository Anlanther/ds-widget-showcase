import type { WkConversationSummary } from "@widget-kit/chat";
import {
    AI_CHAT_DEMO_MAX_PREVIEW_LENGTH,
    AI_CHAT_DEMO_MAX_TITLE_LENGTH,
} from "../constants/ai-chat-demo.constants";
import type { ChatConversation } from "../models/ai-chat-demo.models";

export function conversationTitleFromPrompt(prompt: string): string {
    const compact = prompt.replace(/\s+/g, " ").trim();
    if (compact.length <= AI_CHAT_DEMO_MAX_TITLE_LENGTH) {
        return compact;
    }
    return `${compact.slice(0, AI_CHAT_DEMO_MAX_TITLE_LENGTH - 3)}...`;
}

export function summarizeConversation(
    conversation: ChatConversation,
): WkConversationSummary {
    const last = conversation.messages[conversation.messages.length - 1];
    const preview = last?.content
        .replace(/\s+/g, " ")
        .trim()
        .slice(0, AI_CHAT_DEMO_MAX_PREVIEW_LENGTH);
    return {
        id: conversation.id,
        title: conversation.title,
        ...(preview ? { preview } : {}),
        updatedAt: conversation.updatedAt,
        testId: `aichat-conversation-${conversation.id}`,
    };
}
