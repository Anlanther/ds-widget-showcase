import type { WidgetInstanceInputs } from "./widget-contract";
import type { ActivityWidgetState } from "./widget-states/activity-widget-state";
import { DEFAULT_ACTIVITY_WIDGET_STATE } from "./widget-states/activity-widget-state";
import type { ControlsWidgetState } from "./widget-states/controls-widget-state";
import { DEFAULT_CONTROLS_WIDGET_STATE } from "./widget-states/controls-widget-state";
import type { GoalsWidgetState } from "./widget-states/goals-widget-state";
import { DEFAULT_GOALS_WIDGET_STATE } from "./widget-states/goals-widget-state";
import type { SettingsWidgetState } from "./widget-states/settings-widget-state";
import { DEFAULT_SETTINGS_WIDGET_STATE } from "./widget-states/settings-widget-state";
import type { ShowcaseWidgetState } from "./widget-states/showcase-widget-state";
import { DEFAULT_SHOWCASE_WIDGET_STATE } from "./widget-states/showcase-widget-state";
import type { StatsWidgetState } from "./widget-states/stats-widget-state";
import { DEFAULT_STATS_WIDGET_STATE } from "./widget-states/stats-widget-state";
import type { SurfaceLabWidgetState } from "./widget-states/surface-lab-widget-state";
import { DEFAULT_SURFACE_LAB_WIDGET_STATE } from "./widget-states/surface-lab-widget-state";
import type { TeamWidgetState } from "./widget-states/team-widget-state";
import { DEFAULT_TEAM_WIDGET_STATE } from "./widget-states/team-widget-state";
import type { TokenPreviewWidgetState } from "./widget-states/token-preview-widget-state";
import { DEFAULT_TOKEN_PREVIEW_WIDGET_STATE } from "./widget-states/token-preview-widget-state";

/**
 * Maps each widget kind to the state shape the host may supply for it.
 * Host mock data and widget state readers stay aligned through this map.
 */
export interface WidgetStateByKind {
    readonly metrics: StatsWidgetState;
    readonly team: TeamWidgetState;
    readonly goals: GoalsWidgetState;
    readonly settings: SettingsWidgetState;
    readonly activity: ActivityWidgetState;
    readonly showcase: ShowcaseWidgetState;
    readonly tokens: TokenPreviewWidgetState;
    readonly surfaces: SurfaceLabWidgetState;
    readonly controls: ControlsWidgetState;
}

export type WidgetKind = keyof WidgetStateByKind;

export type WidgetStateFor<K extends WidgetKind> = WidgetStateByKind[K];

export const DEFAULT_WIDGET_STATES: WidgetStateByKind = {
    metrics: DEFAULT_STATS_WIDGET_STATE,
    team: DEFAULT_TEAM_WIDGET_STATE,
    goals: DEFAULT_GOALS_WIDGET_STATE,
    settings: DEFAULT_SETTINGS_WIDGET_STATE,
    activity: DEFAULT_ACTIVITY_WIDGET_STATE,
    showcase: DEFAULT_SHOWCASE_WIDGET_STATE,
    tokens: DEFAULT_TOKEN_PREVIEW_WIDGET_STATE,
    surfaces: DEFAULT_SURFACE_LAB_WIDGET_STATE,
    controls: DEFAULT_CONTROLS_WIDGET_STATE,
};

/**
 * State supplied by the host for one widget instance.
 * The generic parameter keeps the state shape explicit at every call site.
 */
export interface WidgetStateSnapshot<TState> extends WidgetInstanceInputs {
    readonly state: TState;
}
