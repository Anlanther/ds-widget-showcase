export interface ControlsWidgetState {
    readonly priority: string;
    readonly channel: string;
    readonly threshold: number;
    readonly digest: boolean;
    readonly topics: readonly string[];
}

export type NotificationPreferences = ControlsWidgetState;
