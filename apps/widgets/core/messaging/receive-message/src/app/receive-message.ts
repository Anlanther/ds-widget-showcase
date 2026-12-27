import { Component, computed, effect, inject, input } from "@angular/core";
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
import { widgetHostIdentity, widgetStateKey } from "@shared-state/shared-state";
import type { WidgetHostInputs } from "@shared-state/shared-state";
import { WidgetFrame, WidgetFrameHeader } from "@widget-frame/widget-frame";
import {
    RECEIVE_MESSAGE_STATE_KEY,
    RECEIVE_MESSAGE_TYPE_OPTIONS,
} from "./constants/receive-message.constants";
import { ReceiveMessageStore } from "./state/receive-message.store";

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
    providers: [ReceiveMessageStore],
    templateUrl: "./receive-message.html",
    styleUrl: "./receive-message.scss",
    host: {
        "data-test": "recvmsg-root",
    },
})
export class ReceiveMessage {
    readonly host = input.required<WidgetHostInputs>();

    private readonly identity = widgetHostIdentity(this.host);
    private readonly interop = injectInterop(this.identity);
    private readonly store = inject(ReceiveMessageStore);
    private subscription: InteropSubscription | undefined;

    protected readonly typeOptions = RECEIVE_MESSAGE_TYPE_OPTIONS;
    protected readonly selectedTypes = this.store.selectedTypes;
    protected readonly messages = this.store.messages;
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
        this.store.bindKey(() =>
            widgetStateKey({
                appId: this.identity.appId(),
                workspaceId: this.identity.workspaceId(),
                widgetId: this.identity.widgetId(),
                key: RECEIVE_MESSAGE_STATE_KEY,
            }),
        );
        effect(
            () => {
                const selected = this.selectedTypes();
                this.syncSubscriptions(selected);
            },
            { debugName: "receiveMessage.subscriptions" },
        );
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

    protected onSelectionChange(value: DsChipListValue): void {
        let next: readonly InteropMessageType[];
        if (Array.isArray(value)) {
            next = value.filter(isInteropMessageType);
        } else if (typeof value === "string" && isInteropMessageType(value)) {
            next = [value];
        } else {
            next = [];
        }
        this.store.setSelectedTypes(next);
    }

    protected typeLabel(type: InteropMessageType): string {
        return INTEROP_MESSAGE_CATALOG[type].label;
    }

    protected typeBadgeVariant(type: InteropMessageType): DsBadgeVariant {
        return INTEROP_MESSAGE_CATALOG[type].severity;
    }

    protected clear(): void {
        this.store.clear();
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
        this.store.receive(message);
    }
}
