export interface ShowcaseWidgetState {
    readonly lastAction: string;
}

export const DEFAULT_SHOWCASE_WIDGET_STATE: ShowcaseWidgetState = {
    lastAction: "Interact with any component to inspect its outputs",
};
