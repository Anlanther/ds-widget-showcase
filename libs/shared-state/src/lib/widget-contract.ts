import type { DsBadgeVariant, DsCardIconTone } from "@design-system/ui";

/**
 * Header inputs the host supplies to every remote widget card.
 */
export interface WidgetChromeInputs {
    readonly title: string;
    readonly subtitle?: string;
    readonly icon?: string;
    readonly iconTone: DsCardIconTone;
    readonly badge?: string;
    readonly badgeVariant: DsBadgeVariant;
}

/**
 * Identity of a widget instance inside a workspace.
 * Widgets key any persisted or lifted state by these values.
 */
export interface WidgetInstanceInputs {
    readonly widgetId: string;
    readonly workspaceId: string;
}

/**
 * Intent a widget sends to the host instead of mutating host-owned state.
 */
export type WidgetAction = {
    readonly type: "notify";
    readonly message: string;
};

export type WidgetActionHandler = (action: WidgetAction) => void;

/**
 * Complete input contract shared by the host remote loader and every widget remote.
 */
export interface WidgetHostInputs
    extends WidgetChromeInputs, WidgetInstanceInputs {
    /** Stable ID of the app (workbench tab) that hosts this widget instance. */
    readonly appId: string;
    readonly onAction: WidgetActionHandler;
}
