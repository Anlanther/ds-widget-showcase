import { Component, computed, input, signal } from "@angular/core";
import { DsDatePipe } from "@design-system/pipes";
import {
    DsBadge,
    DsBadgeVariant,
    DsButton,
    DsCard,
    DsEmptyState,
} from "@design-system/ui";
import { DsChipList } from "@design-system/forms";
import { DsInline } from "@design-system/layout";
import type { DsChipListValue } from "@design-system/forms";
import {
    INTEROP_MESSAGE_CATALOG,
    INTEROP_MESSAGE_TYPES,
    appChannelSelectionLabel,
    injectInterop,
    isInteropMessageType,
} from "@interop/interop";
import type {
    InteropMessageEnvelope,
    InteropMessageType,
    InteropSubscription,
} from "@interop/interop";
import { widgetHostIdentity } from "@shared-state/shared-state";
import type { WidgetHostInputs } from "@shared-state/shared-state";
import { WidgetFrame, WidgetFrameHeader } from "@widget-frame/widget-frame";
import {
    RECEIVE_MESSAGE_DEFAULT_STATE,
    RECEIVE_MESSAGE_HISTORY_LIMIT,
    RECEIVE_MESSAGE_TYPE_OPTIONS,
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
    readonly host = input.required<WidgetHostInputs>();

    private readonly identity = widgetHostIdentity(this.host);
    private readonly interop = injectInterop(this.identity);
    private subscription: InteropSubscription | undefined;
    private nextMessageId = 1;

    protected readonly typeOptions = RECEIVE_MESSAGE_TYPE_OPTIONS;
    protected readonly selectedTypes = signal<readonly InteropMessageType[]>(
        [...RECEIVE_MESSAGE_DEFAULT_STATE.subscribedTypes],
        { debugName: "receiveMessage.selectedTypes" },
    );
    protected readonly messages = signal<readonly ReceivedWidgetMessage[]>([], {
        debugName: "receiveMessage.messages",
    });
    protected readonly channelLabel = computed(
        () => appChannelSelectionLabel(this.interop.selection()),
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
        this.host().onAction({ type: "edit" });
    }

    protected requestRemove(): void {
        this.host().onAction({ type: "remove" });
    }

    protected onSelectionChange(value: DsChipListValue): void {
        let next: readonly InteropMessageType[];
        if (Array.isArray(value)) {
            next = value.filter(isInteropMessageType);
        } else if (typeof value === "string" && isInteropMessageType(value)) {
            next = [value];
        } else {
            next = [];
        }
        this.selectedTypes.set(next);
        this.syncSubscriptions(next);
    }

    protected typeLabel(type: InteropMessageType): string {
        return INTEROP_MESSAGE_CATALOG[type].label;
    }

    protected typeBadgeVariant(type: InteropMessageType): DsBadgeVariant {
        return INTEROP_MESSAGE_CATALOG[type].severity;
    }

    protected clear(): void {
        this.messages.set([]);
    }

    private syncSubscriptions(selected: readonly InteropMessageType[]): void {
        this.subscription?.unsubscribe();
        this.subscription = undefined;
        const types = INTEROP_MESSAGE_TYPES.filter((type) =>
            selected.includes(type),
        );
        if (types.length === 0) {
            return;
        }
        this.subscription = this.interop.subscribeMany(types, (message) =>
            this.receive(message),
        );
    }

    private receive(message: InteropMessageEnvelope): void {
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
