export interface ToggleItem {
    readonly id: string;
    readonly label: string;
    readonly description: string;
    readonly defaultChecked: boolean;
}

export interface SettingsState {
    readonly toggles: readonly ToggleItem[];
}
