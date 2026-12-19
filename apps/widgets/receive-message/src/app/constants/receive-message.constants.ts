import type { DsChipOption } from "@design-system/forms";
import type { DsBadgeVariant } from "@design-system/ui";
import { WIDGET_MESSAGE_TYPES } from "@shared-state/shared-state";
import type { WidgetMessageType } from "@shared-state/shared-state";
import type { ReceiveMessageState } from "../models/receive-message.model";

export const RECEIVE_MESSAGE_DEFAULT_STATE: ReceiveMessageState = {
    subscribedTypes: [...WIDGET_MESSAGE_TYPES],
};

export const RECEIVE_MESSAGE_TYPE_OPTIONS: readonly DsChipOption[] = [
    { value: "message.info", label: "Info", icon: "info" },
    { value: "message.warning", label: "Warning", icon: "alert-triangle" },
    { value: "message.alert", label: "Alert", icon: "bell" },
];

export const RECEIVE_MESSAGE_TYPE_LABELS: Readonly<
    Record<WidgetMessageType, string>
> = {
    "message.info": "Info",
    "message.warning": "Warning",
    "message.alert": "Alert",
};

export const RECEIVE_MESSAGE_TYPE_VARIANTS: Readonly<
    Record<WidgetMessageType, DsBadgeVariant>
> = {
    "message.info": "info",
    "message.warning": "warning",
    "message.alert": "danger",
};

export const RECEIVE_MESSAGE_HISTORY_LIMIT = 40;
