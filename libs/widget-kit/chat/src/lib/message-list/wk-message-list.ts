import {
    Component,
    ElementRef,
    afterRenderEffect,
    computed,
    input,
    output,
    signal,
    viewChild,
} from "@angular/core";
import { DateService } from "@date-service/date-service";
import type {
    ChatAttachment,
    ChatSource,
    ChatToolCall,
} from "@chat-service/chat-service";
import { DsExpansionPanel } from "@design-system/disclosure";
import {
    DsAvatar,
    DsBadge,
    DsBanner,
    DsBannerAction,
    DsButton,
    DsMessageBubble,
    DsMessageBubbleActions,
    DsMessageBubbleAvatar,
    DsTypingIndicator,
} from "@design-system/ui";
import type {
    WkChatMessage,
    WkMessageFeedback,
    WkMessageFeedbackEvent,
} from "../chat-models";
import { WkAttachmentList } from "../attachment-list/wk-attachment-list";
import { WkDateDivider } from "../date-divider/wk-date-divider";
import { WkMarkdown } from "../markdown/wk-markdown";
import { WkMessageActions } from "../message-actions/wk-message-actions";
import { WkMessageThinking } from "../message-thinking/wk-message-thinking";
import { WkScrollToBottom } from "../scroll-to-bottom/wk-scroll-to-bottom";
import { WkSourceList } from "../source-list/wk-source-list";

@Component({
    selector: "wk-message-list",
    imports: [
        DsAvatar,
        DsBadge,
        DsBanner,
        DsBannerAction,
        DsButton,
        DsExpansionPanel,
        DsMessageBubble,
        DsMessageBubbleActions,
        DsMessageBubbleAvatar,
        DsTypingIndicator,
        WkAttachmentList,
        WkDateDivider,
        WkMarkdown,
        WkMessageActions,
        WkMessageThinking,
        WkScrollToBottom,
        WkSourceList,
    ],
    templateUrl: "./wk-message-list.html",
    styleUrl: "./wk-message-list.scss",
    host: {
        class: "wk-message-list-host",
        "[attr.data-test]": "testId() ?? null",
    },
})
export class WkMessageList {
    private readonly scrollRef = viewChild<ElementRef<HTMLElement>>("scroll");
    private readonly statuses = new Map<string, string>();
    private previousCount = 0;
    private lastSignature = "";

    readonly messages = input<readonly WkChatMessage[]>([]);
    readonly assistantName = input<string>("Assistant");
    readonly userName = input<string>("You");
    readonly logLabel = input<string>("Conversation");
    readonly typingLabel = input<string>("Assistant is typing");
    readonly thinkingLabel = input<string>("Thinking");
    readonly retryLabel = input<string>("Retry");
    readonly openSourceLabel = input<string>("Open source");
    readonly emptyLabel = input<string>("No messages yet");
    readonly showActions = input<boolean>(true);
    readonly showDateDividers = input<boolean>(true);
    readonly completionAnnouncement = input<string>(
        "Assistant finished responding.",
    );
    readonly interruptedAnnouncement = input<string>("Response interrupted.");
    readonly errorAnnouncement = input<string>("Assistant response failed.");
    readonly testId = input<string | undefined>(undefined);

    readonly feedbackSelected = output<WkMessageFeedbackEvent>();
    readonly regenerateRequested = output<string>();
    readonly retryRequested = output<string>();
    readonly attachmentPreviewed = output<ChatAttachment>();
    readonly sourceActivated = output<ChatSource>();

    protected readonly atBottom = signal(true);
    protected readonly unread = signal(0);
    protected readonly announcement = signal("");
    protected readonly hasStreaming = computed(() =>
        this.messages().some((message) => message.status === "streaming"),
    );

    constructor() {
        afterRenderEffect(() => {
            const messages = this.messages();
            this.trackAnnouncements(messages);
            const count = messages.length;
            const last = messages[count - 1];
            const signature = [
                count,
                last?.id ?? "",
                last?.content.length ?? 0,
                last?.reasoning?.length ?? 0,
                last?.toolCalls?.length ?? 0,
                last?.sources?.length ?? 0,
                last?.status ?? "",
            ].join("|");
            if (signature === this.lastSignature) {
                return;
            }
            const added = count - this.previousCount;
            this.lastSignature = signature;
            this.previousCount = count;
            if (added > 0 && count > 1 && !this.atBottom()) {
                this.unread.update((value) => value + added);
            }
            if (this.atBottom() && count > 0) {
                this.scrollToEnd();
            }
        });
    }

    protected onScroll(): void {
        const element = this.scrollRef()?.nativeElement;
        if (!element) {
            return;
        }
        const distance =
            element.scrollHeight - element.scrollTop - element.clientHeight;
        if (distance <= 32) {
            this.atBottom.set(true);
            this.unread.set(0);
        } else {
            this.atBottom.set(false);
        }
    }

    protected jumpToLatest(): void {
        this.scrollToEnd();
    }

    protected showDateDivider(index: number): boolean {
        if (!this.showDateDividers()) {
            return false;
        }
        const messages = this.messages();
        const message = messages[index];
        if (!message?.createdAt) {
            return false;
        }
        if (index === 0) {
            return true;
        }
        const previous = messages[index - 1];
        if (!previous?.createdAt) {
            return true;
        }
        return !DateService.isSameDay(previous.createdAt, message.createdAt);
    }

    protected roleLabel(message: WkChatMessage): string {
        switch (message.role) {
            case "user":
                return this.userName();
            case "assistant":
                return this.assistantName();
            case "system":
                return "System";
            case "tool":
                return "Tool";
        }
    }

    protected status(
        message: WkChatMessage,
    ): "complete" | "streaming" | "interrupted" | "error" {
        return message.status ?? "complete";
    }

    protected toolTitle(tool: ChatToolCall): string {
        return `Tool: ${tool.name}`;
    }

    protected toolSubtitle(tool: ChatToolCall): string {
        return tool.status;
    }

    protected onFeedback(messageId: string, feedback: WkMessageFeedback): void {
        this.feedbackSelected.emit({ messageId, feedback });
    }

    protected onRegenerate(messageId: string): void {
        this.regenerateRequested.emit(messageId);
    }

    protected onRetry(messageId: string): void {
        this.retryRequested.emit(messageId);
    }

    protected onAttachmentPreview(attachment: ChatAttachment): void {
        this.attachmentPreviewed.emit(attachment);
    }

    protected onSourceActivated(source: ChatSource): void {
        this.sourceActivated.emit(source);
    }

    private scrollToEnd(): void {
        const element = this.scrollRef()?.nativeElement;
        if (!element) {
            return;
        }
        element.scrollTop = element.scrollHeight;
        this.atBottom.set(true);
        this.unread.set(0);
    }

    private trackAnnouncements(messages: readonly WkChatMessage[]): void {
        const currentIds = new Set<string>();
        for (const message of messages) {
            currentIds.add(message.id);
            const status = message.status ?? "complete";
            const previous = this.statuses.get(message.id);
            if (previous === "streaming" && status !== "streaming") {
                if (status === "complete") {
                    this.announcement.set(this.completionAnnouncement());
                } else if (status === "interrupted") {
                    this.announcement.set(this.interruptedAnnouncement());
                } else if (status === "error") {
                    this.announcement.set(this.errorAnnouncement());
                }
            }
            this.statuses.set(message.id, status);
        }
        for (const id of this.statuses.keys()) {
            if (!currentIds.has(id)) {
                this.statuses.delete(id);
            }
        }
    }
}
