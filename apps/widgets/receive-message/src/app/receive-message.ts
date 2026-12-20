import { Component, computed, input, signal } from "@angular/core";
import { DsDatePipe } from "@design-system/pipes";
import {
    DsBadge,
    DsBadgeVariant,
    DsButton,
    DsCard,
    DsCardIconTone,
    DsEmptyState,
} from "@design-system/ui";
import { DsChipList } from "@design-system/forms";
import { DsInline } from "@design-system/layout";
import type { DsChipListValue } from "@design-system/forms";
import { WidgetFrame, WidgetFrameHeader } from "@widget-frame/widget-frame";
import {
    WIDGET_MESSAGE_TYPES,
    appChannelSelectionLabel,
    injectWidgetChannel,
} from "@shared-state/shared-state";
import type {
    WidgetActionHandler,
    WidgetMessageEnvelope,
    WidgetMessageSubscription,
    WidgetMessageType,
} from "@shared-state/shared-state";
import {
    RECEIVE_MESSAGE_DEFAULT_STATE,
    RECEIVE_MESSAGE_HISTORY_LIMIT,
    RECEIVE_MESSAGE_TYPE_LABELS,
    RECEIVE_MESSAGE_TYPE_OPTIONS,
    RECEIVE_MESSAGE_TYPE_VARIANTS,
} from "./constants/receive-message.constants";
import type { ReceivedWidgetMessage } from "./models/receive-message.model";

@Component({
    selector: "app-receive-message",
    imports: [
        DsDatePipe,
        DsBadge,
        DsButton,
        DsCard,
        DsChipList,
        DsEmptyState,
        DsInline,
        WidgetFrame,
        WidgetFrameHeader,
    ],
    templateUrl: "./receive-message.html",
    styleUrl: "./receive-message.scss",
})
export class ReceiveMessage {
    readonly title = input.required<string>();
    readonly subtitle = input<string | undefined>(undefined);
    readonly icon = input<string | undefined>(undefined);
    readonly iconTone = input<DsCardIconTone>("primary");
    readonly badge = input<string | undefined>(undefined);
    readonly badgeVariant = input<DsBadgeVariant>("neutral");
    readonly tags = input<readonly string[]>([]);
    readonly cols = input<number | undefined>(undefined);
    readonly rows = input<number | undefined>(undefined);
    readonly manageable = input<boolean>(false);
    readonly widgetId = input.required<string>();
    readonly workspaceId = input.required<string>();
    readonly appId = input.required<string>();
    readonly onAction = input<WidgetActionHandler | undefined>(undefined);

    private readonly channel = injectWidgetChannel({
        appId: this.appId,
        workspaceId: this.workspaceId,
        widgetId: this.widgetId,
    });
    private subscriptions: WidgetMessageSubscription[] = [];
    private nextMessageId = 1;

    protected readonly typeOptions = RECEIVE_MESSAGE_TYPE_OPTIONS;
    protected readonly selectedTypes = signal<readonly string[]>(
        [...RECEIVE_MESSAGE_DEFAULT_STATE.subscribedTypes],
        { debugName: "receiveMessage.selectedTypes" },
    );
    protected readonly messages = signal<readonly ReceivedWidgetMessage[]>([], {
        debugName: "receiveMessage.messages",
    });
    protected readonly channelLabel = computed(
        () => appChannelSelectionLabel(this.channel.selection()),
        { debugName: "receiveMessage.channelLabel" },
    );
    protected readonly selectionSummary = computed(() => {
        const count = this.selectedTypes().length;
        return count === 0
            ? "No message types selected"
            : `${count} ${count === 1 ? "type" : "types"} subscribed`;
    });

    constructor() {
        this.syncSubscriptions(this.selectedTypes());
    }

    protected requestEdit(): void {
        this.onAction()?.({ type: "edit" });
    }

    protected requestRemove(): void {
        this.onAction()?.({ type: "remove" });
    }

    protected onSelectionChange(value: DsChipListValue): void {
        let next: readonly string[];
        if (Array.isArray(value)) {
            next = value.filter(
                (item): item is string => typeof item === "string",
            );
        } else if (typeof value === "string") {
            next = [value];
        } else {
            next = [];
        }
        this.selectedTypes.set(next);
        this.syncSubscriptions(next);
    }

    protected typeLabel(type: WidgetMessageType): string {
        return RECEIVE_MESSAGE_TYPE_LABELS[type];
    }

    protected typeBadgeVariant(type: WidgetMessageType): DsBadgeVariant {
        return RECEIVE_MESSAGE_TYPE_VARIANTS[type];
    }

    protected clear(): void {
        this.messages.set([]);
    }

    private syncSubscriptions(selected: readonly string[]): void {
        for (const subscription of this.subscriptions) {
            subscription.unsubscribe();
        }
        this.subscriptions = [];
        for (const type of WIDGET_MESSAGE_TYPES) {
            if (!selected.includes(type)) {
                continue;
            }
            this.subscriptions.push(
                this.channel.subscribe(type, (message) =>
                    this.receive(message),
                ),
            );
        }
    }

    private receive(message: WidgetMessageEnvelope): void {
        const entry: ReceivedWidgetMessage = {
            id: this.nextMessageId++,
            type: message.type,
            text: message.payload.text,
            sender: { ...message.sender },
            sentAt: message.sentAt,
        };
        this.messages.update((current) =>
            [entry, ...current].slice(0, RECEIVE_MESSAGE_HISTORY_LIMIT),
        );
    }
}
