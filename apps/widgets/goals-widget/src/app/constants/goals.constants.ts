import type { GoalsWidgetState } from "../models/goal-item.model";

export const DEFAULT_GOALS_WIDGET_STATE: GoalsWidgetState = {
    goals: [
        {
            id: "tokens",
            label: "Design tokens",
            value: 82,
            max: 100,
            variant: "primary",
        },
        {
            id: "audit",
            label: "Component audit",
            value: 64,
            max: 100,
            variant: "success",
        },
        {
            id: "docs",
            label: "Documentation",
            value: 48,
            max: 100,
            variant: "warning",
        },
    ],
};

export const GOAL_PROGRESS_STEP = 5;
