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
    INTEROP_MESSAGE_CATALOG,
    appChannelSelectionLabel,
    createInteropMessage,
    injectInterop,
    isInteropMessageType,
} from "@interop/interop";
import type { InteropMessageType } from "@interop/interop";
import type { WidgetActionHandler } from "@shared-state/shared-state";
import {
    WidgetFrame,
    WidgetFrameFooter,
    WidgetFrameHeader,
} from "@widget-frame/widget-frame";
import {
    SEND_MESSAGE_DEFAULT_STATE,
    SEND_MESSAGE_TYPE_OPTIONS,
} from "./constants/send-message.constants";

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

    private readonly interop = injectInterop({
        appId: this.appId,
        workspaceId: this.workspaceId,
        widgetId: this.widgetId,
    });

    protected readonly messageType = signal<InteropMessageType>(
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
        () => appChannelSelectionLabel(this.interop.selection()),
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
        if (typeof value === "string" && isInteropMessageType(value)) {
            this.messageType.set(value);
        }
    }

    protected send(): void {
        const text = this.draftText().trim();
        if (!text) {
            return;
        }
        const type = this.messageType();
        const label = INTEROP_MESSAGE_CATALOG[type].label;
        this.interop.publish(createInteropMessage(type, { text }));
        this.draftText.set("");
        this.sentCount.update((count) => count + 1);
        this.lastSent.set(`${label}: ${text}`);
        this.onAction()?.({
            type: "notify",
            message: `Sent ${label} message`,
        });
    }
}
