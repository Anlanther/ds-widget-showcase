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
