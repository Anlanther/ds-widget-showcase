import type { WidgetKind, WidgetRemoteConfig } from "../models/workbench.model";

export const WIDGET_REMOTES: Readonly<Record<WidgetKind, WidgetRemoteConfig>> =
    {
        metrics: {
            container: "widgets_stats_widget",
            expose: "Widget",
            supportsPreset: true,
        },
        team: {
            container: "widgets_team_widget",
            expose: "Widget",
            supportsPreset: true,
        },
        goals: {
            container: "widgets_goals_widget",
            expose: "Widget",
            supportsPreset: true,
        },
        settings: {
            container: "widgets_settings_widget",
            expose: "Widget",
            supportsPreset: true,
        },
        activity: {
            container: "widgets_activity_widget",
            expose: "Widget",
            supportsPreset: true,
        },
        showcase: {
            container: "widgets_showcase_widget",
            expose: "Widget",
            supportsPreset: false,
        },
        tokens: {
            container: "widgets_token_preview_widget",
            expose: "Widget",
            supportsPreset: false,
        },
        surfaces: {
            container: "widgets_surface_lab_widget",
            expose: "Widget",
            supportsPreset: false,
        },
        controls: {
            container: "widgets_controls_widget",
            expose: "Widget",
            supportsPreset: false,
        },
    };
