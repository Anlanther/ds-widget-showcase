import type { DsChipOption } from "@design-system/forms";
import {
    INTEROP_MESSAGE_CATALOG,
    INTEROP_MESSAGE_TYPES,
} from "@interop/interop";
import type { ReceiveMessageState } from "../models/receive-message.model";

export const RECEIVE_MESSAGE_DEFAULT_STATE: ReceiveMessageState = {
    subscribedTypes: [...INTEROP_MESSAGE_TYPES],
    messages: [],
};

export const RECEIVE_MESSAGE_STATE_SCHEMA_VERSION = 1;

export const RECEIVE_MESSAGE_STATE_KEY = "state";

export const RECEIVE_MESSAGE_TYPE_OPTIONS: readonly DsChipOption[] =
    INTEROP_MESSAGE_TYPES.map((type) => {
        const definition = INTEROP_MESSAGE_CATALOG[type];
        return {
            value: type,
            label: definition.label,
            icon: definition.icon,
        };
    });

export const RECEIVE_MESSAGE_HISTORY_LIMIT = 40;
