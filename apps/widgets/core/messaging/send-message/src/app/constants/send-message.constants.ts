import type { DsSelectOption } from "@design-system/forms";
import {
    INTEROP_MESSAGE_CATALOG,
    INTEROP_TEXT_MESSAGE_TYPES,
    InteropMessageType,
} from "@interop/interop";
import type { SendMessageState } from "../models/send-message.model";

export const SEND_MESSAGE_DEFAULT_STATE: SendMessageState = {
    type: InteropMessageType.Info,
    text: "",
};

export const SEND_MESSAGE_TYPE_OPTIONS: readonly DsSelectOption[] =
    INTEROP_TEXT_MESSAGE_TYPES.map((type) => {
        const definition = INTEROP_MESSAGE_CATALOG[type];
        return {
            value: type,
            label: definition.label,
            description: definition.description,
            icon: definition.icon,
        };
    });
