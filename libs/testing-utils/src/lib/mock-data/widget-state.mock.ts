import type { WidgetStateSnapshot } from "@shared-state/shared-state";
import { ACTIVITY_MOCK_STATES } from "./activity.mock";
import { CONTROLS_MOCK_STATES } from "./controls.mock";
import { GOALS_MOCK_STATES } from "./goals.mock";
import { SETTINGS_MOCK_STATES } from "./settings.mock";
import { SHOWCASE_MOCK_STATES } from "./showcase.mock";
import { STATS_MOCK_STATES } from "./stats.mock";
import { SURFACE_LAB_MOCK_STATES } from "./surface-lab.mock";
import { TEAM_MOCK_STATES } from "./team.mock";
import { TOKEN_PREVIEW_MOCK_STATES } from "./token-preview.mock";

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
    metrics: STATS_MOCK_STATES,
    team: TEAM_MOCK_STATES,
    goals: GOALS_MOCK_STATES,
    settings: SETTINGS_MOCK_STATES,
    activity: ACTIVITY_MOCK_STATES,
    showcase: SHOWCASE_MOCK_STATES,
    tokens: TOKEN_PREVIEW_MOCK_STATES,
    surfaces: SURFACE_LAB_MOCK_STATES,
    controls: CONTROLS_MOCK_STATES,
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
