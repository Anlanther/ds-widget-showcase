import type { SettingsState } from "../models/toggle-item.model";

export const DEFAULT_SETTINGS_STATE: SettingsState = {
    toggles: [
        {
            id: "page-views",
            label: "Page analytics",
            description: "Collect aggregate page views across the workspace.",
            defaultChecked: true,
        },
        {
            id: "session-replay",
            label: "Session replay",
            description: "Record anonymized session interactions for review.",
            defaultChecked: false,
        },
        {
            id: "cookies",
            label: "Preference cookies",
            description: "Store interface preferences on this device.",
            defaultChecked: true,
        },
    ],
};
