import type { DsBadgeVariant } from "@design-system/ui";
import type { WidgetMessageType } from "@shared-state/shared-state";

export const MESSAGE_LOGGER_TYPE_LABELS: Readonly<
    Record<WidgetMessageType, string>
> = {
    "message.info": "Info",
    "message.warning": "Warning",
    "message.alert": "Alert",
};

export const MESSAGE_LOGGER_TYPE_VARIANTS: Readonly<
    Record<WidgetMessageType, DsBadgeVariant>
> = {
    "message.info": "info",
    "message.warning": "warning",
    "message.alert": "danger",
};

export const MESSAGE_LOGGER_HISTORY_LIMIT = 100;
