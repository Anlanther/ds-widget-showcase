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
 * Read-only context supplied when a widget renders inside a host-owned dialog.
 * Widgets treat it as optional and keep their standalone behavior when absent.
 */
export interface WidgetDialogInputs {
    readonly context: Readonly<Record<string, string>>;
}

export const WIDGET_FEATURE_ACTIONS = [
    "create",
    "read",
    "update",
    "delete",
] as const;

export type WidgetFeatureAction = (typeof WIDGET_FEATURE_ACTIONS)[number];

/** Effective access to one admin-controlled widget feature for a session. */
export interface WidgetFeatureAccess {
    readonly enabled: boolean;
    readonly read: boolean;
    readonly create: boolean;
    readonly update: boolean;
    readonly delete: boolean;
}

/** Default feature access for hosts without feature policies and for previews. */
export const DEFAULT_WIDGET_FEATURE_ACCESS: WidgetFeatureAccess = {
    enabled: true,
    read: true,
    create: true,
    update: true,
    delete: true,
};

export function isWidgetFeatureAction(
    value: unknown,
): value is WidgetFeatureAction {
    return (
        typeof value === "string" &&
        (WIDGET_FEATURE_ACTIONS as readonly string[]).includes(value)
    );
}

/**
 * Complete input contract shared by the host remote loader and every widget remote.
 */
export interface WidgetHostInputs extends WidgetInstanceInputs {
    /** Stable ID of the app (workbench tab) that hosts this widget instance. */
    readonly appId: string;
    readonly onAction: WidgetActionHandler;
    /** True when access policy restricts this placement to read-only use. */
    readonly readOnly?: boolean;
    /** Effective access to admin-controlled widget features keyed by feature key. */
    readonly features?: Readonly<Record<string, WidgetFeatureAccess>>;
    /** Present only when the widget is rendered inside a host-owned dialog. */
    readonly dialog?: WidgetDialogInputs;
}
