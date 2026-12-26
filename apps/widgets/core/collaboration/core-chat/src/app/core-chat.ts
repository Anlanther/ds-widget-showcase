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
import type { ChatAttachment } from "@chat-service/chat-service";
import { DsComposer, DsChip } from "@design-system/forms";
import { DsDialog } from "@design-system/overlays";
import { DsEmptyState } from "@design-system/ui";
import type { WidgetHostInputs } from "@shared-state/shared-state";
import { WidgetFrame } from "@widget-frame/widget-frame";
import {
    WkAttachmentList,
    WkConversationList,
    WkMessageList,
    formatBytes,
    provideWkChatTransport,
} from "@widget-kit/chat";
import type { WkMessageFeedbackEvent } from "@widget-kit/chat";
import { CORE_CHAT_STARTERS } from "./constants/core-chat.constants";
import { CoreChatStore } from "./state/core-chat.store";

@Component({
    selector: "app-core-chat",
    imports: [
        DsChip,
        DsComposer,
        DsDialog,
        DsEmptyState,
        WkAttachmentList,
        WkConversationList,
        WkMessageList,
        WidgetFrame,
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

    protected requestEdit(): void {
        this.host().onAction({ type: "edit" });
    }

    protected requestRemove(): void {
        this.host().onAction({ type: "remove" });
    }

    protected requestToggleCollapse(): void {
        this.host().onAction({ type: "toggle-collapse" });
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
}
