export interface ControlsWidgetState {
    readonly priority: string;
    readonly channel: string;
    readonly threshold: number;
    readonly digest: boolean;
    readonly topics: readonly string[];
}

export type NotificationPreferences = ControlsWidgetState;

export const DEFAULT_CONTROLS_WIDGET_STATE: ControlsWidgetState = {
    priority: "normal",
    channel: "in-app",
    threshold: 65,
    digest: true,
    topics: ["design", "engineering"],
};
