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
    CORE_CHAT_MAX_TITLE_LENGTH,
    CORE_CHAT_NEW_CONVERSATION_TITLE,
} from "../constants/core-chat.constants";
import type { ChatConversation } from "../models/core-chat.models";

@Injectable()
export class CoreChatStore implements ChatTransport {
    private readonly chat = inject(ChatService);
    private readonly destroyRef = inject(DestroyRef);

    private readonly conversationsState = signal<readonly ChatConversation[]>(
        [],
    );
    private readonly activeIdState = signal<string | null>(null);
    private readonly streamingState = signal(false);
    private subscription: Subscription | null = null;
    private streamTarget: {
        readonly conversationId: string;
        readonly messageId: string;
    } | null = null;
    private sequence = 0;
    private conversationSequence = 0;

    readonly activeId = this.activeIdState.asReadonly();
    readonly streaming = this.streamingState.asReadonly();
    readonly conversations = this.conversationsState.asReadonly();
    readonly activeConversation = computed(
        () =>
            this.conversationsState().find(
                (conversation) => conversation.id === this.activeIdState(),
            ) ?? null,
    );
    readonly activeMessages = computed(
        () => this.activeConversation()?.messages ?? [],
    );
    readonly summaries = computed<readonly WkConversationSummary[]>(() =>
        this.conversationsState().map((conversation) =>
            this.toSummary(conversation),
        ),
    );

    constructor() {
        this.destroyRef.onDestroy(() => {
            this.subscription?.unsubscribe();
            this.subscription = null;
        });
    }

    streamReply(request: ChatRequest): Observable<ChatStreamEvent> {
        return this.chat.streamReply(request);
    }

    newConversation(): void {
        const active = this.activeConversation();
        if (active && active.messages.length === 0) {
            return;
        }
        this.createConversation(CORE_CHAT_NEW_CONVERSATION_TITLE);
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
            conversation = this.createConversation(this.titleFrom(text));
        }
        const conversationId = conversation.id;
        const now = DateService.nowISO();
        const userMessage: WkChatMessage = {
            id: this.nextMessageId(),
            role: "user",
            content: text,
            createdAt: now,
            status: "complete",
            ...(attachments.length > 0 ? { attachments } : {}),
        };
        const assistantMessage: WkChatMessage = {
            id: this.nextMessageId(),
            role: "assistant",
            content: "",
            createdAt: now,
            status: "streaming",
        };
        this.conversationsState.update((conversations) =>
            conversations.map((item) =>
                item.id === conversationId
                    ? {
                          ...item,
                          title:
                              item.title === CORE_CHAT_NEW_CONVERSATION_TITLE
                                  ? this.titleFrom(text)
                                  : item.title,
                          updatedAt: now,
                          messages: [
                              ...item.messages,
                              userMessage,
                              assistantMessage,
                          ],
                      }
                    : item,
            ),
        );
        this.beginStream(conversationId, assistantMessage.id, {
            prompt: text,
            conversationId,
            ...(attachments.length > 0 ? { attachments } : {}),
        });
    }

    stop(): void {
        const target = this.streamTarget;
        const subscription = this.subscription;
        this.subscription = null;
        this.streamTarget = null;
        this.streamingState.set(false);
        subscription?.unsubscribe();
        if (!target) {
            return;
        }
        this.patchMessage(target.conversationId, target.messageId, (message) =>
            message.status === "streaming"
                ? { ...message, status: "interrupted" }
                : message,
        );
    }

    regenerate(messageId: string): void {
        this.rerunAssistantMessage(messageId);
    }

    retry(messageId: string): void {
        this.rerunAssistantMessage(messageId);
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

    private rerunAssistantMessage(messageId: string): void {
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
        this.conversationsState.update((conversations) =>
            conversations.map((item) =>
                item.id === conversation.id
                    ? {
                          ...item,
                          updatedAt: now,
                          messages: truncated.map((message) =>
                              message.id === messageId
                                  ? {
                                        id: message.id,
                                        role: "assistant",
                                        content: "",
                                        createdAt: message.createdAt,
                                        status: "streaming",
                                    }
                                  : message,
                          ),
                      }
                    : item,
            ),
        );
        this.beginStream(conversation.id, messageId, {
            prompt: promptMessage.content,
            conversationId: conversation.id,
            ...(promptMessage.attachments &&
            promptMessage.attachments.length > 0
                ? { attachments: promptMessage.attachments }
                : {}),
        });
    }

    private createConversation(title: string): ChatConversation {
        const now = DateService.nowISO();
        const conversation: ChatConversation = {
            id: `conv-${++this.conversationSequence}`,
            title,
            createdAt: now,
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
                    "The mock assistant stream failed.",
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
            case "text-delta":
                this.patchMessage(conversationId, messageId, (message) => ({
                    ...message,
                    content: message.content + event.delta,
                }));
                break;
            case "reasoning-delta":
                this.patchMessage(conversationId, messageId, (message) => ({
                    ...message,
                    reasoning: (message.reasoning ?? "") + event.delta,
                }));
                break;
            case "tool-start":
                this.patchMessage(conversationId, messageId, (message) => ({
                    ...message,
                    toolCalls: [
                        ...(message.toolCalls ?? []),
                        {
                            id: event.id,
                            name: event.name,
                            status: "running",
                        },
                    ],
                }));
                break;
            case "tool-result":
                this.patchMessage(conversationId, messageId, (message) => {
                    const calls = message.toolCalls ?? [];
                    const exists = calls.some((call) => call.id === event.id);
                    const status = event.status ?? "complete";
                    return {
                        ...message,
                        toolCalls: exists
                            ? calls.map((call) =>
                                  call.id === event.id
                                      ? {
                                            ...call,
                                            status,
                                            result: event.result,
                                        }
                                      : call,
                              )
                            : [
                                  ...calls,
                                  {
                                      id: event.id,
                                      name: event.name,
                                      status,
                                      result: event.result,
                                  },
                              ],
                    };
                });
                break;
            case "source":
                this.patchMessage(conversationId, messageId, (message) => {
                    const sources = message.sources ?? [];
                    if (sources.some((source) => source.id === event.id)) {
                        return message;
                    }
                    return {
                        ...message,
                        sources: [
                            ...sources,
                            {
                                id: event.id,
                                title: event.title,
                                ...(event.url ? { url: event.url } : {}),
                                ...(event.kind ? { kind: event.kind } : {}),
                                ...(event.snippet
                                    ? { snippet: event.snippet }
                                    : {}),
                                ...(event.page !== undefined
                                    ? { page: event.page }
                                    : {}),
                                ...(event.section
                                    ? { section: event.section }
                                    : {}),
                                ...(event.publishedAt
                                    ? { publishedAt: event.publishedAt }
                                    : {}),
                            },
                        ],
                    };
                });
                break;
            case "done":
                this.finishWithStatus(conversationId, messageId, "complete");
                break;
            case "error":
                this.finishWithStatus(
                    conversationId,
                    messageId,
                    "error",
                    event.message,
                );
                break;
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
        const subscription = this.subscription;
        this.subscription = null;
        this.streamTarget = null;
        this.streamingState.set(false);
        subscription?.unsubscribe();
        this.patchMessage(conversationId, messageId, (message) => ({
            ...message,
            status,
            ...(error !== undefined ? { error } : {}),
        }));
        const now = DateService.nowISO();
        this.conversationsState.update((conversations) =>
            conversations.map((conversation) =>
                conversation.id === conversationId
                    ? { ...conversation, updatedAt: now }
                    : conversation,
            ),
        );
    }

    private patchMessage(
        conversationId: string,
        messageId: string,
        updater: (message: WkChatMessage) => WkChatMessage,
    ): void {
        this.conversationsState.update((conversations) =>
            conversations.map((conversation) =>
                conversation.id === conversationId
                    ? {
                          ...conversation,
                          messages: conversation.messages.map((message) =>
                              message.id === messageId
                                  ? updater(message)
                                  : message,
                          ),
                      }
                    : conversation,
            ),
        );
    }

    private findMessage(
        conversationId: string,
        messageId: string,
    ): WkChatMessage | undefined {
        return this.conversationsState()
            .find((conversation) => conversation.id === conversationId)
            ?.messages.find((message) => message.id === messageId);
    }

    private toSummary(conversation: ChatConversation): WkConversationSummary {
        const last = conversation.messages[conversation.messages.length - 1];
        const preview = last?.content.replace(/\s+/g, " ").trim().slice(0, 80);
        return {
            id: conversation.id,
            title: conversation.title,
            ...(preview ? { preview } : {}),
            updatedAt: conversation.updatedAt,
            testId: `core-chat-conversation-${conversation.id}`,
        };
    }

    private nextMessageId(): string {
        return `msg-${++this.sequence}`;
    }

    private titleFrom(text: string): string {
        const compact = text.replace(/\s+/g, " ").trim();
        if (compact.length <= CORE_CHAT_MAX_TITLE_LENGTH) {
            return compact;
        }
        return `${compact.slice(0, CORE_CHAT_MAX_TITLE_LENGTH - 3)}...`;
    }
}
