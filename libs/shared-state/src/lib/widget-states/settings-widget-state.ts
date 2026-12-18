export interface ToggleItem {
    readonly id: string;
    readonly label: string;
    readonly description: string;
    readonly defaultChecked: boolean;
}

export interface SettingsWidgetState {
    readonly toggles: readonly ToggleItem[];
}

export const DEFAULT_SETTINGS_WIDGET_STATE: SettingsWidgetState = {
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
