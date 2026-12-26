import { Component, computed, input, signal } from "@angular/core";
import { DsDatePipe } from "@design-system/pipes";
import {
    DsBadge,
    DsBadgeVariant,
    DsButton,
    DsCard,
    DsEmptyState,
} from "@design-system/ui";
import { DsInline } from "@design-system/layout";
import {
    INTEROP_MESSAGE_CATALOG,
    appChannelSelectionLabel,
    injectInterop,
    interopMessageText,
} from "@interop/interop";
import type {
    InteropMessageEnvelope,
    InteropMessageType,
} from "@interop/interop";
import { widgetHostIdentity } from "@shared-state/shared-state";
import type { WidgetHostInputs } from "@shared-state/shared-state";
import { WidgetFrame, WidgetFrameHeader } from "@widget-frame/widget-frame";
import { MESSAGE_LOGGER_HISTORY_LIMIT } from "./constants/message-logger.constants";
import type { LoggedWidgetMessage } from "./models/message-logger.model";

@Component({
    selector: "app-message-logger",
    imports: [
        DsDatePipe,
        DsBadge,
        DsButton,
        DsCard,
        DsEmptyState,
        DsInline,
        WidgetFrame,
        WidgetFrameHeader,
    ],
    templateUrl: "./message-logger.html",
    styleUrl: "./message-logger.scss",
    host: {
        "data-test": "msglog-root",
    },
})
export class MessageLogger {
    readonly host = input.required<WidgetHostInputs>();

    private readonly identity = widgetHostIdentity(this.host);
    private readonly interop = injectInterop(this.identity);
    private nextLogId = 1;

    protected readonly entries = signal<readonly LoggedWidgetMessage[]>([], {
        debugName: "messageLogger.entries",
    });
    protected readonly channelLabel = computed(
        () => appChannelSelectionLabel(this.interop.selection()),
        { debugName: "messageLogger.channelLabel" },
    );
    protected readonly historyLimit = MESSAGE_LOGGER_HISTORY_LIMIT;

    constructor() {
        this.interop.subscribeAll((message) => this.log(message));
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

    protected typeLabel(type: InteropMessageType): string {
        return INTEROP_MESSAGE_CATALOG[type].label;
    }

    protected typeBadgeVariant(type: InteropMessageType): DsBadgeVariant {
        return INTEROP_MESSAGE_CATALOG[type].severity;
    }

    protected clear(): void {
        this.entries.set([]);
    }

    private log(message: InteropMessageEnvelope): void {
        const entry: LoggedWidgetMessage = {
            id: this.nextLogId++,
            type: message.type,
            text: interopMessageText(message),
            sender: { ...message.sender },
            sentAt: message.sentAt,
        };
        this.entries.update((current) =>
            [entry, ...current].slice(0, MESSAGE_LOGGER_HISTORY_LIMIT),
        );
    }
}
