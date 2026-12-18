import type { WidgetKind, WidgetRemoteConfig } from "../models/workbench.model";

export const WIDGET_REMOTES: Readonly<Record<WidgetKind, WidgetRemoteConfig>> =
    {
        metrics: {
            container: "widgets_stats_widget",
            expose: "Widget",
        },
        team: {
            container: "widgets_team_widget",
            expose: "Widget",
        },
        goals: {
            container: "widgets_goals_widget",
            expose: "Widget",
        },
        settings: {
            container: "widgets_settings_widget",
            expose: "Widget",
        },
        activity: {
            container: "widgets_activity_widget",
            expose: "Widget",
        },
        showcase: {
            container: "widgets_showcase_widget",
            expose: "Widget",
        },
        tokens: {
            container: "widgets_token_preview_widget",
            expose: "Widget",
        },
        surfaces: {
            container: "widgets_surface_lab_widget",
            expose: "Widget",
        },
        controls: {
            container: "widgets_controls_widget",
            expose: "Widget",
        },
    };
