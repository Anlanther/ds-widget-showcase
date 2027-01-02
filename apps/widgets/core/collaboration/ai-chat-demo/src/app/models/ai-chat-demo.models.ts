import type { WkChatMessage } from "@widget-kit/chat";

export interface ChatConversation {
    readonly id: string;
    readonly title: string;
    readonly updatedAt: string;
    readonly messages: readonly WkChatMessage[];
}
