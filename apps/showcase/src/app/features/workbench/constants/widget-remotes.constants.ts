import type { WidgetKind, WidgetRemoteConfig } from "../models/workbench.model";

export const WIDGET_REMOTES: Readonly<Record<WidgetKind, WidgetRemoteConfig>> =
    {
        metrics: {
            container: "widgets_stats",
            expose: "Widget",
        },
        team: {
            container: "widgets_team",
            expose: "Widget",
        },
        goals: {
            container: "widgets_goals",
            expose: "Widget",
        },
        settings: {
            container: "widgets_settings",
            expose: "Widget",
        },
        activity: {
            container: "widgets_activity",
            expose: "Widget",
        },
        showcase: {
            container: "widgets_showcase",
            expose: "Widget",
        },
        tokens: {
            container: "widgets_token_preview",
            expose: "Widget",
        },
        surfaces: {
            container: "widgets_surface_lab",
            expose: "Widget",
        },
        controls: {
            container: "widgets_controls",
            expose: "Widget",
        },
    };
