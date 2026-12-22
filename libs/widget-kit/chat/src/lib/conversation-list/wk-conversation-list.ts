import { Component, computed, input, model, output } from "@angular/core";
import { DateService } from "@date-service/date-service";
import { DsNavList } from "@design-system/navigation";
import type { DsNavItem } from "@design-system/navigation";
import { DsButton } from "@design-system/ui";
import type { WkConversationSummary } from "../chat-models";

@Component({
    selector: "wk-conversation-list",
    imports: [DsButton, DsNavList],
    templateUrl: "./wk-conversation-list.html",
    styleUrl: "./wk-conversation-list.scss",
    host: {
        class: "wk-conversation-list-host",
        "[attr.data-test]": "testId() ?? null",
    },
})
export class WkConversationList {
    readonly conversations = input<readonly WkConversationSummary[]>([]);
    readonly activeId = model<string | null>(null);
    readonly heading = input<string>("Conversations");
    readonly ariaLabel = input<string>("Conversations");
    readonly newLabel = input<string>("New chat");
    readonly emptyLabel = input<string>("No conversations yet");
    readonly showCreate = input<boolean>(true);
    readonly testId = input<string | undefined>(undefined);

    readonly selected = output<string>();
    readonly created = output<void>();

    protected readonly items = computed<readonly DsNavItem[]>(() =>
        this.conversations().map((conversation) => ({
            id: conversation.id,
            label: conversation.title,
            description: this.describe(conversation),
            icon: "message-square",
            testId: conversation.testId,
        })),
    );

    protected onSelect(item: DsNavItem): void {
        this.selected.emit(item.id);
    }

    protected create(): void {
        this.created.emit();
    }

    private describe(conversation: WkConversationSummary): string | undefined {
        const parts: string[] = [];
        if (
            conversation.updatedAt &&
            DateService.isValid(conversation.updatedAt)
        ) {
            parts.push(DateService.format(conversation.updatedAt, "DDD"));
        }
        if (conversation.preview) {
            parts.push(conversation.preview);
        }
        return parts.length > 0 ? parts.join(" · ") : undefined;
    }
}
