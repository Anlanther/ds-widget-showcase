import { Component, computed, input, signal } from "@angular/core";
import { DsBadge, DsButton } from "@design-system/ui";
import { DsInput, DsSelect } from "@design-system/forms";
import type { DsSelectValue } from "@design-system/forms";
import {
    INTEROP_MESSAGE_CATALOG,
    appChannelSelectionLabel,
    createInteropMessage,
    injectInterop,
    isTextInteropMessageType,
} from "@interop/interop";
import type { TextInteropMessageType } from "@interop/interop";
import { widgetHostIdentity } from "@shared-state/shared-state";
import type { WidgetHostInputs } from "@shared-state/shared-state";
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
    host: {
        "data-test": "sendmsg-root",
    },
})
export class SendMessage {
    readonly host = input.required<WidgetHostInputs>();

    private readonly identity = widgetHostIdentity(this.host);
    private readonly interop = injectInterop(this.identity);

    protected readonly messageType = signal<TextInteropMessageType>(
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
        this.host().onAction({ type: "edit" });
    }

    protected requestRemove(): void {
        this.host().onAction({ type: "remove" });
    }

    protected requestToggleCollapse(): void {
        this.host().onAction({ type: "toggle-collapse" });
    }

    protected onTypeChange(value: DsSelectValue): void {
        if (typeof value === "string" && isTextInteropMessageType(value)) {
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
        this.host().onAction({
            type: "notify",
            message: `Sent ${label} message`,
        });
    }
}
