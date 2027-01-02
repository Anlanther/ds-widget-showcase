import type {
    WidgetAction,
    WidgetFeatureAccess,
} from "@shared-state/shared-state";
import type {
    WidgetLayout,
    WorkspaceWidget,
} from "../../models/workbench.model";

export interface WorkspaceWidgetView {
    readonly widget: WorkspaceWidget;
    readonly locked: boolean;
    readonly readOnly: boolean;
    readonly lockReason?: string;
    readonly readOnlyReason?: string;
    readonly features: Readonly<Record<string, WidgetFeatureAccess>>;
    readonly collapsed: boolean;
}

export interface WorkspaceGridWidgetAction {
    readonly widget: WorkspaceWidget;
    readonly action: WidgetAction;
}

export type WorkspaceWidgetFrameAction = "edit" | "remove" | "toggle-collapse";

export interface WorkspaceGridWidgetFrameAction {
    readonly widget: WorkspaceWidget;
    readonly action: WorkspaceWidgetFrameAction;
}

export interface WorkspaceGridLayoutChange {
    readonly widgetId: string;
    readonly layout: WidgetLayout;
}

export interface WorkspaceGridStackReorder {
    readonly upper: WorkspaceWidget;
    readonly lower: WorkspaceWidget;
}
