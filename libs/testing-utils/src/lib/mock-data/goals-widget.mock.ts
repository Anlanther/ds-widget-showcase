import { DEFAULT_GOALS_WIDGET_STATE } from "../../../../shared-state/src";
import type { GoalsWidgetState } from "../../../../shared-state/src";

export const GOALS_WIDGET_MOCK_STATES: Readonly<
    Record<string, GoalsWidgetState>
> = {
    studio: DEFAULT_GOALS_WIDGET_STATE,
    analytics: {
        goals: [
            {
                id: "organic",
                label: "Organic sessions",
                value: 72,
                max: 100,
                variant: "primary",
            },
            {
                id: "trials",
                label: "Trial signups",
                value: 58,
                max: 100,
                variant: "success",
            },
            {
                id: "activation",
                label: "Activation rate",
                value: 41,
                max: 100,
                variant: "warning",
            },
        ],
    },
    foundations: {
        goals: [
            {
                id: "adoption",
                label: "Token adoption",
                value: 74,
                max: 100,
                variant: "primary",
            },
            {
                id: "coverage",
                label: "Storybook coverage",
                value: 88,
                max: 100,
                variant: "success",
            },
            {
                id: "cleanup",
                label: "Legacy cleanup",
                value: 56,
                max: 100,
                variant: "warning",
            },
        ],
    },
    roles: {
        goals: [
            {
                id: "review",
                label: "Quarterly review",
                value: 50,
                max: 100,
                variant: "warning",
            },
            {
                id: "policies",
                label: "Policy acknowledgements",
                value: 80,
                max: 100,
                variant: "success",
            },
            {
                id: "privileged",
                label: "Privileged access",
                value: 30,
                max: 100,
                variant: "danger",
            },
        ],
    },
};
