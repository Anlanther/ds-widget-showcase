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
import { DsInline } from "@design-system/layout";
import { WidgetFrame, WidgetFrameHeader } from "@widget-frame/widget-frame";
import {
    appChannelSelectionLabel,
    injectWidgetChannel,
} from "@shared-state/shared-state";
import type {
    WidgetActionHandler,
    WidgetMessageEnvelope,
    WidgetMessageType,
} from "@shared-state/shared-state";
import {
    MESSAGE_LOGGER_HISTORY_LIMIT,
    MESSAGE_LOGGER_TYPE_LABELS,
    MESSAGE_LOGGER_TYPE_VARIANTS,
} from "./constants/message-logger.constants";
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
})
export class MessageLogger {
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
    private nextLogId = 1;

    protected readonly entries = signal<readonly LoggedWidgetMessage[]>([], {
        debugName: "messageLogger.entries",
    });
    protected readonly channelLabel = computed(
        () => appChannelSelectionLabel(this.channel.selection()),
        { debugName: "messageLogger.channelLabel" },
    );
    protected readonly historyLimit = MESSAGE_LOGGER_HISTORY_LIMIT;

    constructor() {
        this.channel.subscribeAll((message) => this.log(message));
    }

    protected requestEdit(): void {
        this.onAction()?.({ type: "edit" });
    }

    protected requestRemove(): void {
        this.onAction()?.({ type: "remove" });
    }

    protected typeLabel(type: WidgetMessageType): string {
        return MESSAGE_LOGGER_TYPE_LABELS[type];
    }

    protected typeBadgeVariant(type: WidgetMessageType): DsBadgeVariant {
        return MESSAGE_LOGGER_TYPE_VARIANTS[type];
    }

    protected clear(): void {
        this.entries.set([]);
    }

    private log(message: WidgetMessageEnvelope): void {
        const entry: LoggedWidgetMessage = {
            id: this.nextLogId++,
            type: message.type,
            text: message.payload.text,
            sender: { ...message.sender },
            sentAt: message.sentAt,
        };
        this.entries.update((current) =>
            [entry, ...current].slice(0, MESSAGE_LOGGER_HISTORY_LIMIT),
        );
    }
}
