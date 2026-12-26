import type { WidgetAction } from "@shared-state/shared-state";
import type {
    WidgetLayout,
    WorkspaceWidget,
} from "../../models/workbench.model";

export interface WorkspaceWidgetView {
    readonly widget: WorkspaceWidget;
    readonly locked: boolean;
    readonly collapsed: boolean;
}

export interface WorkspaceGridWidgetAction {
    readonly widget: WorkspaceWidget;
    readonly action: WidgetAction;
}

export interface WorkspaceGridLayoutChange {
    readonly widgetId: string;
    readonly layout: WidgetLayout;
}

export interface WorkspaceGridStackReorder {
    readonly upper: WorkspaceWidget;
    readonly lower: WorkspaceWidget;
}
