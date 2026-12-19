import { Component, computed, input, signal } from "@angular/core";
import {
    DsBadge,
    DsBadgeVariant,
    DsButton,
    DsCardIconTone,
} from "@design-system/ui";
import { DsInput, DsSelect } from "@design-system/forms";
import type { DsSelectValue } from "@design-system/forms";
import {
    WidgetFrame,
    WidgetFrameFooter,
    WidgetFrameHeader,
} from "@widget-frame/widget-frame";
import {
    appChannelSelectionLabel,
    injectWidgetChannel,
    isWidgetMessageType,
} from "@shared-state/shared-state";
import type {
    WidgetActionHandler,
    WidgetMessageType,
} from "@shared-state/shared-state";
import {
    SEND_MESSAGE_DEFAULT_STATE,
    SEND_MESSAGE_TYPE_LABELS,
    SEND_MESSAGE_TYPE_OPTIONS,
} from "../constants/send-message.constants";

@Component({
    selector: "app-send-message",
    imports: [
        DsBadge,
        DsButton,
        DsInput,
        DsSelect,
        WidgetFrame,
        WidgetFrameFooter,
        WidgetFrameHeader,
    ],
    templateUrl: "./send-message.html",
    styleUrl: "./send-message.scss",
})
export class SendMessage {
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

    protected readonly messageType = signal<WidgetMessageType>(
        SEND_MESSAGE_DEFAULT_STATE.type,
        { debugName: "sendMessage.messageType" },
    );
    protected readonly draftText = signal(SEND_MESSAGE_DEFAULT_STATE.text, {
        debugName: "sendMessage.draftText",
    });
    protected readonly sentCount = signal(0, {
        debugName: "sendMessage.sentCount",
    });
    protected readonly lastSent = signal<string | null>(null, {
        debugName: "sendMessage.lastSent",
    });
    protected readonly typeOptions = SEND_MESSAGE_TYPE_OPTIONS;
    protected readonly channelLabel = computed(
        () => appChannelSelectionLabel(this.channel.selection()),
        { debugName: "sendMessage.channelLabel" },
    );
    protected readonly canSend = computed(
        () => this.draftText().trim().length > 0,
        { debugName: "sendMessage.canSend" },
    );
    protected readonly headingNote = computed(() => {
        const lastSent = this.lastSent();
        return lastSent ? `Last sent: ${lastSent}` : `${this.sentCount()} sent`;
    });

    protected requestEdit(): void {
        this.onAction()?.({ type: "edit" });
    }

    protected requestRemove(): void {
        this.onAction()?.({ type: "remove" });
    }

    protected onTypeChange(value: DsSelectValue): void {
        if (typeof value === "string" && isWidgetMessageType(value)) {
            this.messageType.set(value);
        }
    }

    protected send(): void {
        const text = this.draftText().trim();
        if (!text) {
            return;
        }
        const type = this.messageType();
        this.publish(type, text);
        this.draftText.set("");
        this.sentCount.update((count) => count + 1);
        this.lastSent.set(`${SEND_MESSAGE_TYPE_LABELS[type]}: ${text}`);
        this.onAction()?.({
            type: "notify",
            message: `Sent ${SEND_MESSAGE_TYPE_LABELS[type]} message`,
        });
    }

    private publish(type: WidgetMessageType, text: string): void {
        switch (type) {
            case "message.info":
                this.channel.publish({
                    type: "message.info",
                    payload: { text },
                });
                break;
            case "message.warning":
                this.channel.publish({
                    type: "message.warning",
                    payload: { text },
                });
                break;
            case "message.alert":
                this.channel.publish({
                    type: "message.alert",
                    payload: { text },
                });
                break;
        }
    }
}
