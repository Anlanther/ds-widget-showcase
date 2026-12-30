import {
    Component,
    DestroyRef,
    ElementRef,
    computed,
    inject,
    input,
    signal,
    viewChild,
} from "@angular/core";
import type { ChatAttachment, ChatSource } from "@chat-service/chat-service";
import { DsComposer, DsChip } from "@design-system/forms";
import { DsDialog } from "@design-system/overlays";
import { DsEmptyState } from "@design-system/ui";
import { HostCommandService, HostCommandType } from "@interop/interop";
import type { WidgetHostInputs } from "@shared-state/shared-state";
import { WidgetContent } from "@widget-frame/widget-frame";
import {
    WkAttachmentList,
    WkConversationList,
    WkMessageList,
    formatBytes,
    provideWkChatTransport,
} from "@widget-kit/chat";
import type { WkMessageFeedbackEvent } from "@widget-kit/chat";
import {
    CORE_CHAT_DOC_VIEWER_WIDGET_TYPE,
    CORE_CHAT_MAX_SOURCE_TITLE_LENGTH,
    CORE_CHAT_MAX_SOURCE_URL_LENGTH,
    CORE_CHAT_STARTERS,
} from "./constants/core-chat.constants";
import { CoreChatStore } from "./state/core-chat.store";

@Component({
    selector: "app-core-chat",
    imports: [
        WidgetContent,
        DsChip,
        DsComposer,
        DsDialog,
        DsEmptyState,
        WkAttachmentList,
        WkConversationList,
        WkMessageList,
    ],
    providers: [CoreChatStore, provideWkChatTransport(CoreChatStore)],
    templateUrl: "./core-chat.html",
    styleUrl: "./core-chat.scss",
    host: {
        "data-test": "core-chat-root",
    },
})
export class CoreChat {
    private readonly fileInput =
        viewChild<ElementRef<HTMLInputElement>>("fileInput");
    private readonly hostCommands = inject(HostCommandService);
    private readonly objectUrls = new Set<string>();
    private attachmentSequence = 0;

    readonly host = input.required<WidgetHostInputs>();

    protected readonly store = inject(CoreChatStore);
    protected readonly starters = CORE_CHAT_STARTERS;
    protected readonly formatBytes = formatBytes;
    protected readonly messages = this.store.activeMessages;
    protected readonly summaries = this.store.summaries;
    protected readonly hasMessages = computed(() => this.messages().length > 0);
    protected readonly draft = signal("");
    protected readonly draftAttachments = signal<readonly ChatAttachment[]>([]);
    protected readonly previewed = signal<ChatAttachment | null>(null);
    protected readonly previewOpen = signal(false);

    constructor() {
        inject(DestroyRef).onDestroy(() => {
            for (const url of this.objectUrls) {
                URL.revokeObjectURL(url);
            }
            this.objectUrls.clear();
        });
    }

    protected onSelectConversation(conversationId: string | null): void {
        this.store.selectConversation(conversationId);
    }

    protected newConversation(): void {
        this.store.newConversation();
        this.draftAttachments.set([]);
    }

    protected send(prompt: string): void {
        if (!prompt.trim()) {
            return;
        }
        this.store.send(prompt, this.draftAttachments());
        this.draftAttachments.set([]);
    }

    protected sendStarter(starter: string): void {
        this.store.send(starter);
    }

    protected stop(): void {
        this.store.stop();
    }

    protected requestAttach(): void {
        this.fileInput()?.nativeElement.click();
    }

    protected onFiles(event: Event): void {
        const input = event.target as HTMLInputElement;
        const files = Array.from(input.files ?? []);
        if (files.length === 0) {
            return;
        }
        const attachments: ChatAttachment[] = files.map((file) => {
            let url: string | undefined;
            if (
                file.type.startsWith("image/") &&
                typeof URL.createObjectURL === "function"
            ) {
                url = URL.createObjectURL(file);
                this.objectUrls.add(url);
            }
            return {
                id: `att-${++this.attachmentSequence}`,
                name: file.name,
                size: file.size,
                ...(file.type ? { kind: file.type } : {}),
                ...(url ? { url } : {}),
            };
        });
        this.draftAttachments.update((current) => [...current, ...attachments]);
        input.value = "";
    }

    protected removeAttachment(id: string): void {
        const attachment = this.draftAttachments().find(
            (candidate) => candidate.id === id,
        );
        if (attachment?.url) {
            URL.revokeObjectURL(attachment.url);
            this.objectUrls.delete(attachment.url);
        }
        this.draftAttachments.update((current) =>
            current.filter((candidate) => candidate.id !== id),
        );
    }

    protected openPreview(attachment: ChatAttachment): void {
        this.previewed.set(attachment);
        this.previewOpen.set(true);
    }

    protected onFeedback(event: WkMessageFeedbackEvent): void {
        this.store.feedback(event.messageId, event.feedback);
    }

    protected onRegenerate(messageId: string): void {
        this.store.regenerate(messageId);
    }

    protected onRetry(messageId: string): void {
        this.store.retry(messageId);
    }

    protected onSourceActivated(source: ChatSource): void {
        const url = source.url?.trim();
        if (!url) {
            this.notify("This source has no link to open.");
            return;
        }
        if (!this.isSafeSourceUrl(url)) {
            this.notify("This source link cannot be opened in the viewer.");
            return;
        }
        if (url.length > CORE_CHAT_MAX_SOURCE_URL_LENGTH) {
            this.notify("This source link is too long for the viewer.");
            return;
        }
        const title = this.sourceTitle(source);
        const result = this.hostCommands.execute({
            type: HostCommandType.WidgetDialogOpen,
            widgetType: CORE_CHAT_DOC_VIEWER_WIDGET_TYPE,
            title,
            context: {
                url,
                title,
                ...(source.kind ? { kind: source.kind } : {}),
            },
            size: { width: 960, height: 720 },
            movable: true,
            confirmClose: false,
        });
        if (!result.ok) {
            this.notify(result.reason);
        }
    }

    private notify(message: string): void {
        this.host().onAction({ type: "notify", message });
    }

    private sourceTitle(source: ChatSource): string {
        const title = source.title.trim();
        if (title.length <= CORE_CHAT_MAX_SOURCE_TITLE_LENGTH) {
            return title || "Source";
        }
        return `${title.slice(0, CORE_CHAT_MAX_SOURCE_TITLE_LENGTH - 3)}...`;
    }

    private isSafeSourceUrl(value: string): boolean {
        try {
            const url = new URL(value);
            return url.protocol === "http:" || url.protocol === "https:";
        } catch {
            return false;
        }
    }
}
