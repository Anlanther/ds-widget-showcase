import {
    DestroyRef,
    Injectable,
    computed,
    inject,
    signal,
} from "@angular/core";
import { DateService } from "@date-service/date-service";
import { ChatService } from "@chat-service/chat-service";
import type {
    ChatAttachment,
    ChatRequest,
    ChatStreamEvent,
} from "@chat-service/chat-service";
import type {
    ChatTransport,
    WkChatMessage,
    WkConversationSummary,
    WkMessageFeedback,
} from "@widget-kit/chat";
import type { Observable, Subscription } from "rxjs";
import {
    AI_CHAT_DEMO_NEW_CONVERSATION_TITLE,
    AI_CHAT_DEMO_STREAM_ERROR_MESSAGE,
} from "../constants/ai-chat-demo.constants";
import type { ChatConversation } from "../models/ai-chat-demo.models";
import {
    conversationTitleFromPrompt,
    summarizeConversation,
} from "../utils/ai-chat-demo-conversation.utils";
import {
    applyChatStreamEvent,
    createStreamingAssistantMessage,
    createUserMessage,
    restartAssistantMessage,
} from "../utils/ai-chat-demo-message.utils";

interface AiChatDemoStreamTarget {
    readonly conversationId: string;
    readonly messageId: string;
}

@Injectable()
export class AiChatDemoStore implements ChatTransport {
    private readonly chat = inject(ChatService);
    private readonly destroyRef = inject(DestroyRef);

    private readonly conversationsState = signal<readonly ChatConversation[]>(
        [],
        { debugName: "aiChatDemoStore.conversations" },
    );
    private readonly activeIdState = signal<string | null>(null, {
        debugName: "aiChatDemoStore.activeId",
    });
    private readonly streamingState = signal(false, {
        debugName: "aiChatDemoStore.streaming",
    });
    private subscription: Subscription | null = null;
    private streamTarget: AiChatDemoStreamTarget | null = null;
    private messageSequence = 0;
    private conversationSequence = 0;

    readonly activeId = this.activeIdState.asReadonly();
    readonly streaming = this.streamingState.asReadonly();
    private readonly activeConversation = computed(
        () =>
            this.conversationsState().find(
                (conversation) => conversation.id === this.activeIdState(),
            ) ?? null,
        { debugName: "aiChatDemoStore.activeConversation" },
    );
    readonly activeMessages = computed(
        () => this.activeConversation()?.messages ?? [],
        { debugName: "aiChatDemoStore.activeMessages" },
    );
    readonly summaries = computed<readonly WkConversationSummary[]>(
        () =>
            this.conversationsState().map((conversation) =>
                summarizeConversation(conversation),
            ),
        { debugName: "aiChatDemoStore.summaries" },
    );

    constructor() {
        this.destroyRef.onDestroy(() => this.stopStream());
    }

    streamReply(request: ChatRequest): Observable<ChatStreamEvent> {
        return this.chat.streamReply(request);
    }

    newConversation(): void {
        const active = this.activeConversation();
        if (active && active.messages.length === 0) {
            return;
        }
        this.createConversation(AI_CHAT_DEMO_NEW_CONVERSATION_TITLE);
    }

    selectConversation(conversationId: string | null): void {
        if (!conversationId || conversationId === this.activeIdState()) {
            return;
        }
        this.stop();
        this.activeIdState.set(conversationId);
    }

    send(prompt: string, attachments: readonly ChatAttachment[] = []): void {
        const text = prompt.trim();
        if (!text || this.streamingState()) {
            return;
        }
        let conversation = this.activeConversation();
        if (!conversation) {
            conversation = this.createConversation(
                conversationTitleFromPrompt(text),
            );
        }
        const conversationId = conversation.id;
        const now = DateService.nowISO();
        const userMessage = createUserMessage(
            this.nextMessageId(),
            text,
            now,
            attachments,
        );
        const assistantMessage = createStreamingAssistantMessage(
            this.nextMessageId(),
            now,
        );
        this.updateConversation(conversationId, (item) => ({
            ...item,
            title:
                item.title === AI_CHAT_DEMO_NEW_CONVERSATION_TITLE
                    ? conversationTitleFromPrompt(text)
                    : item.title,
            updatedAt: now,
            messages: [...item.messages, userMessage, assistantMessage],
        }));
        this.beginStream(conversationId, assistantMessage.id, {
            prompt: text,
            conversationId,
            ...(attachments.length > 0 ? { attachments } : {}),
        });
    }

    stop(): void {
        const target = this.streamTarget;
        this.stopStream();
        if (!target) {
            return;
        }
        this.patchMessage(target.conversationId, target.messageId, (message) =>
            message.status === "streaming"
                ? { ...message, status: "interrupted" }
                : message,
        );
    }

    rerun(messageId: string): void {
        const conversation = this.activeConversation();
        if (!conversation || this.streamingState()) {
            return;
        }
        const index = conversation.messages.findIndex(
            (message) =>
                message.id === messageId && message.role === "assistant",
        );
        if (index < 0) {
            return;
        }
        const promptMessage = [...conversation.messages.slice(0, index)]
            .reverse()
            .find((message) => message.role === "user");
        if (!promptMessage) {
            return;
        }
        const now = DateService.nowISO();
        const truncated = conversation.messages.slice(0, index + 1);
        this.updateConversation(conversation.id, (item) => ({
            ...item,
            updatedAt: now,
            messages: truncated.map((message) =>
                message.id === messageId
                    ? restartAssistantMessage(message)
                    : message,
            ),
        }));
        this.beginStream(conversation.id, messageId, {
            prompt: promptMessage.content,
            conversationId: conversation.id,
            ...(promptMessage.attachments &&
            promptMessage.attachments.length > 0
                ? { attachments: promptMessage.attachments }
                : {}),
        });
    }

    feedback(messageId: string, feedback: WkMessageFeedback): void {
        const conversation = this.activeConversation();
        if (!conversation) {
            return;
        }
        this.patchMessage(conversation.id, messageId, (message) => ({
            ...message,
            feedback: message.feedback === feedback ? undefined : feedback,
        }));
    }

    private createConversation(title: string): ChatConversation {
        const now = DateService.nowISO();
        const conversation: ChatConversation = {
            id: `conv-${++this.conversationSequence}`,
            title,
            updatedAt: now,
            messages: [],
        };
        this.conversationsState.update((conversations) => [
            conversation,
            ...conversations,
        ]);
        this.activeIdState.set(conversation.id);
        return conversation;
    }

    private beginStream(
        conversationId: string,
        messageId: string,
        request: ChatRequest,
    ): void {
        this.streamingState.set(true);
        this.streamTarget = { conversationId, messageId };
        this.subscription = this.streamReply(request).subscribe({
            next: (event) => this.applyEvent(conversationId, messageId, event),
            error: () =>
                this.finishWithStatus(
                    conversationId,
                    messageId,
                    "error",
                    AI_CHAT_DEMO_STREAM_ERROR_MESSAGE,
                ),
            complete: () => this.completeStream(conversationId, messageId),
        });
    }

    private applyEvent(
        conversationId: string,
        messageId: string,
        event: ChatStreamEvent,
    ): void {
        switch (event.type) {
            case "done":
                this.finishWithStatus(conversationId, messageId, "complete");
                return;
            case "error":
                this.finishWithStatus(
                    conversationId,
                    messageId,
                    "error",
                    event.message,
                );
                return;
            default:
                this.patchMessage(conversationId, messageId, (message) =>
                    applyChatStreamEvent(message, event),
                );
        }
    }

    private completeStream(conversationId: string, messageId: string): void {
        const message = this.findMessage(conversationId, messageId);
        if (message?.status === "streaming") {
            this.finishWithStatus(conversationId, messageId, "complete");
        }
    }

    private finishWithStatus(
        conversationId: string,
        messageId: string,
        status: "complete" | "error",
        error?: string,
    ): void {
        this.stopStream();
        this.patchMessage(conversationId, messageId, (message) => ({
            ...message,
            status,
            ...(error !== undefined ? { error } : {}),
        }));
        this.touchConversation(conversationId);
    }

    private stopStream(): void {
        const subscription = this.subscription;
        this.subscription = null;
        this.streamTarget = null;
        this.streamingState.set(false);
        subscription?.unsubscribe();
    }

    private touchConversation(conversationId: string): void {
        const now = DateService.nowISO();
        this.updateConversation(conversationId, (conversation) => ({
            ...conversation,
            updatedAt: now,
        }));
    }

    private updateConversation(
        conversationId: string,
        update: (conversation: ChatConversation) => ChatConversation,
    ): void {
        this.conversationsState.update((conversations) =>
            conversations.map((conversation) =>
                conversation.id === conversationId
                    ? update(conversation)
                    : conversation,
            ),
        );
    }

    private patchMessage(
        conversationId: string,
        messageId: string,
        updater: (message: WkChatMessage) => WkChatMessage,
    ): void {
        this.updateConversation(conversationId, (conversation) => ({
            ...conversation,
            messages: conversation.messages.map((message) =>
                message.id === messageId ? updater(message) : message,
            ),
        }));
    }

    private findMessage(
        conversationId: string,
        messageId: string,
    ): WkChatMessage | undefined {
        return this.conversationsState()
            .find((conversation) => conversation.id === conversationId)
            ?.messages.find((message) => message.id === messageId);
    }

    private nextMessageId(): string {
        return `msg-${++this.messageSequence}`;
    }
}
