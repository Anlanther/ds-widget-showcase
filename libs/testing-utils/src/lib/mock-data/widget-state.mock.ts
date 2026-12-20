import type { WidgetStateSnapshot } from "@shared-state/shared-state";
import { CORE_FILTER_MOCK_STATES } from "./core-filter.mock";

const DEFAULT_MOCK_PRESET = "default";

export interface MockWidgetSource {
    readonly uuid: string;
    readonly type: string;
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

const WIDGET_MOCK_STATES: Readonly<Record<string, WidgetMockPresetStates>> =
    {
        "core-filter": CORE_FILTER_MOCK_STATES,
    };

/**
 * Resolves the mock state payload for a widget type and optional preset.
 * Returns undefined when no fixture matches, so the widget falls back to its own default state.
 */
export function resolveWidgetMockState(
    type: string,
    preset: string | undefined,
): unknown {
    const states = WIDGET_MOCK_STATES[type];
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
                    widget.type,
                    widget.preset,
                );
                if (state === undefined) {
                    return [];
                }
                return [
                    {
                        widgetId: widget.uuid,
                        workspaceId: workspace.id,
                        state,
                    },
                ];
            }),
        ),
    );
}
