import {
    ChangeDetectionStrategy,
    Component,
    computed,
    input,
    signal,
} from "@angular/core";
import {
    DsButton,
    DsCard,
    DsCardFooter,
    DsCardHeaderAction,
    DsCardIconTone,
    DsBadge,
    DsBadgeVariant,
    DsProgress,
    DsProgressVariant,
} from "@design-system/ui";

interface GoalItem {
    readonly id: string;
    readonly label: string;
    readonly value: number;
    readonly max: number;
    readonly variant: DsProgressVariant;
}

const GOALS_BY_PRESET: Readonly<Record<string, readonly GoalItem[]>> = {
    studio: [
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
    analytics: [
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
    foundations: [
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
    roles: [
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
};

@Component({
    selector: "app-goals-widget",
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [
        DsCard,
        DsCardFooter,
        DsCardHeaderAction,
        DsBadge,
        DsButton,
        DsProgress,
    ],
    templateUrl: './goals-widget.html',
    styleUrl: './goals-widget.scss',
})
export class GoalsWidget {
    readonly title = input.required<string>();
    readonly subtitle = input<string | undefined>(undefined);
    readonly icon = input<string | undefined>(undefined);
    readonly iconTone = input<DsCardIconTone>("primary");
    readonly badge = input<string | undefined>(undefined);
    readonly badgeVariant = input<DsBadgeVariant>("neutral");
    readonly preset = input<string | undefined>(undefined);

    protected readonly adjustments = signal<Record<string, number>>({});
    protected readonly baseGoals = computed(
        () =>
            GOALS_BY_PRESET[this.preset() ?? "studio"] ??
            GOALS_BY_PRESET["studio"],
    );
    protected readonly goals = computed(() => {
        const adjustments = this.adjustments();
        return this.baseGoals().map((goal) => ({
            ...goal,
            value: Math.min(
                goal.max,
                Math.max(0, goal.value + (adjustments[goal.id] ?? 0)),
            ),
        }));
    });
    protected readonly average = computed(() => {
        const goals = this.goals();
        if (goals.length === 0) {
            return 0;
        }
        const total = goals.reduce(
            (sum, goal) => sum + (goal.value / goal.max) * 100,
            0,
        );
        return Math.round(total / goals.length);
    });
    protected readonly hasAdjustments = computed(
        () => Object.keys(this.adjustments()).length > 0,
    );

    protected advance(): void {
        const next: Record<string, number> = { ...this.adjustments() };
        for (const goal of this.baseGoals()) {
            next[goal.id] = (next[goal.id] ?? 0) + 5;
        }
        this.adjustments.set(next);
    }

    protected reset(): void {
        this.adjustments.set({});
    }
}
