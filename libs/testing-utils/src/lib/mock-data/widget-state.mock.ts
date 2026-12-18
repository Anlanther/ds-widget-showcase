import { DEFAULT_WIDGET_STATES } from "../../../../shared-state/src";
import type {
    WidgetKind,
    WidgetStateFor,
    WidgetStateSnapshot,
} from "../../../../shared-state/src";
import { ACTIVITY_WIDGET_MOCK_STATES } from "./activity-widget.mock";
import { CONTROLS_WIDGET_MOCK_STATES } from "./controls-widget.mock";
import { GOALS_WIDGET_MOCK_STATES } from "./goals-widget.mock";
import { SETTINGS_WIDGET_MOCK_STATES } from "./settings-widget.mock";
import { SHOWCASE_WIDGET_MOCK_STATES } from "./showcase-widget.mock";
import { STATS_WIDGET_MOCK_STATES } from "./stats-widget.mock";
import { SURFACE_LAB_WIDGET_MOCK_STATES } from "./surface-lab-widget.mock";
import { TEAM_WIDGET_MOCK_STATES } from "./team-widget.mock";
import { TOKEN_PREVIEW_WIDGET_MOCK_STATES } from "./token-preview-widget.mock";

const DEFAULT_MOCK_PRESET = "default";

export interface MockWidgetSource {
    readonly id: string;
    readonly kind: WidgetKind;
    readonly preset?: string;
}

export interface MockWorkspaceSource {
    readonly id: string;
    readonly widgets: readonly MockWidgetSource[];
}

export interface MockWorkspaceTabSource {
    readonly workspaces: readonly MockWorkspaceSource[];
}

type WidgetMockStatesByKind = {
    readonly [K in WidgetKind]: Readonly<Record<string, WidgetStateFor<K>>>;
};

const WIDGET_MOCK_STATES: WidgetMockStatesByKind = {
    metrics: STATS_WIDGET_MOCK_STATES,
    team: TEAM_WIDGET_MOCK_STATES,
    goals: GOALS_WIDGET_MOCK_STATES,
    settings: SETTINGS_WIDGET_MOCK_STATES,
    activity: ACTIVITY_WIDGET_MOCK_STATES,
    showcase: SHOWCASE_WIDGET_MOCK_STATES,
    tokens: TOKEN_PREVIEW_WIDGET_MOCK_STATES,
    surfaces: SURFACE_LAB_WIDGET_MOCK_STATES,
    controls: CONTROLS_WIDGET_MOCK_STATES,
};

/**
 * Resolves the mock state for a widget kind and optional preset, falling back to the shared default.
 */
export function resolveWidgetMockState<K extends WidgetKind>(
    kind: K,
    preset: string | undefined,
): WidgetStateFor<K> {
    const states = WIDGET_MOCK_STATES[kind];
    const value = preset ? states[preset] : undefined;
    return value ?? states[DEFAULT_MOCK_PRESET] ?? DEFAULT_WIDGET_STATES[kind];
}

/**
 * Builds host-supplied mock state for every configured widget instance.
 */
export function createMockWidgetStates(
    tabs: readonly MockWorkspaceTabSource[],
): readonly WidgetStateSnapshot<unknown>[] {
    return tabs.flatMap((tab) =>
        tab.workspaces.flatMap((workspace) =>
            workspace.widgets.map((widget) => ({
                widgetId: widget.id,
                workspaceId: workspace.id,
                state: resolveWidgetMockState(widget.kind, widget.preset),
            })),
        ),
    );
}
