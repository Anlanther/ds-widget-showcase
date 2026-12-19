import type { DsSelectOption } from "@design-system/forms";
import type { WidgetMessageType } from "@shared-state/shared-state";
import type { SendMessageState } from "../models/send-message.model";

export const SEND_MESSAGE_DEFAULT_STATE: SendMessageState = {
    type: "message.info",
    text: "",
};

export const SEND_MESSAGE_TYPE_OPTIONS: readonly DsSelectOption[] = [
    {
        value: "message.info",
        label: "Info",
        description: "General information for subscribers.",
        icon: "info",
    },
    {
        value: "message.warning",
        label: "Warning",
        description: "Something subscribers should review.",
        icon: "alert-triangle",
    },
    {
        value: "message.alert",
        label: "Alert",
        description: "Urgent message for subscribers.",
        icon: "bell",
    },
];

export const SEND_MESSAGE_TYPE_LABELS: Readonly<
    Record<WidgetMessageType, string>
> = {
    "message.info": "Info",
    "message.warning": "Warning",
    "message.alert": "Alert",
};
