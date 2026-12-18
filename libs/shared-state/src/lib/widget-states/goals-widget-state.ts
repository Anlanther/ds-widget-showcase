import type { DsProgressVariant } from "@design-system/ui";

export interface GoalItem {
    readonly id: string;
    readonly label: string;
    readonly value: number;
    readonly max: number;
    readonly variant: DsProgressVariant;
}

export interface GoalsWidgetState {
    readonly goals: readonly GoalItem[];
}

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
