import type { WidgetStateSnapshot } from "@shared-state/shared-state";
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
    readonly metadata: {
        readonly uuid: string;
    };
    readonly kind: string;
    readonly preset?: string;
}

export interface MockWorkspaceSource {
    readonly id: string;
    readonly widgets: readonly MockWidgetSource[];
}

export interface MockWorkspaceTabSource {
    readonly workspaces: readonly MockWorkspaceSource[];
}

type WidgetMockPresetStates = Readonly<Record<string, unknown>>;

const WIDGET_MOCK_STATES: Readonly<Record<string, WidgetMockPresetStates>> = {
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
 * Resolves the mock state payload for a widget kind and optional preset.
 * Returns undefined when no fixture matches, so the widget falls back to its own default state.
 */
export function resolveWidgetMockState(
    kind: string,
    preset: string | undefined,
): unknown {
    const states = WIDGET_MOCK_STATES[kind];
    if (!states) {
        return undefined;
    }
    if (preset) {
        const value = states[preset];
        if (value !== undefined) {
            return value;
        }
    }
    return states[DEFAULT_MOCK_PRESET];
}

/**
 * Builds host-supplied mock state for every configured widget instance that has a matching fixture.
 */
export function createMockWidgetStates(
    tabs: readonly MockWorkspaceTabSource[],
): readonly WidgetStateSnapshot<unknown>[] {
    return tabs.flatMap((tab) =>
        tab.workspaces.flatMap((workspace) =>
            workspace.widgets.flatMap((widget) => {
                const state = resolveWidgetMockState(
                    widget.kind,
                    widget.preset,
                );
                if (state === undefined) {
                    return [];
                }
                return [
                    {
                        widgetId: widget.metadata.uuid,
                        workspaceId: workspace.id,
                        state,
                    },
                ];
            }),
        ),
    );
}
