import {
    Component,
    computed,
    inject,
    input,
    linkedSignal,
} from "@angular/core";
import { SharedStateService } from "@shared-state/shared-state";
import type { WidgetActionHandler } from "@shared-state/shared-state";
import {
    DsBadge,
    DsBadgeVariant,
    DsButton,
    DsCard,
    DsCardFooter,
    DsCardHeaderAction,
    DsCardIconTone,
    DsProgress,
} from "@design-system/ui";
import {
    DEFAULT_GOALS_STATE,
    GOAL_PROGRESS_STEP,
} from "../constants/goals.constants";
import type { GoalsState } from "../models/goal-item.model";

@Component({
    selector: "app-goals",
    imports: [
        DsCard,
        DsCardFooter,
        DsCardHeaderAction,
        DsBadge,
        DsButton,
        DsProgress,
    ],
    templateUrl: "./goals.html",
    styleUrl: "./goals.scss",
})
export class Goals {
    private readonly showcaseState = inject(SharedStateService);

    readonly title = input.required<string>();
    readonly subtitle = input<string | undefined>(undefined);
    readonly icon = input<string | undefined>(undefined);
    readonly iconTone = input<DsCardIconTone>("primary");
    readonly badge = input<string | undefined>(undefined);
    readonly badgeVariant = input<DsBadgeVariant>("neutral");
    readonly widgetId = input.required<string>();
    readonly workspaceId = input.required<string>();
    readonly onAction = input<WidgetActionHandler | undefined>(undefined);

    private readonly hostState =
        this.showcaseState.selectWidgetState<GoalsState>(
            this.widgetId,
            this.workspaceId,
        );

    protected readonly adjustments = linkedSignal<
        GoalsState | undefined,
        Record<string, number>
    >({
        source: this.hostState,
        computation: () => ({}),
        debugName: "goalsWidget.adjustments",
    });
    protected readonly baseGoals = computed(
        () => this.hostState()?.goals ?? DEFAULT_GOALS_STATE.goals,
        { debugName: "goalsWidget.baseGoals" },
    );
    protected readonly goals = computed(
        () => {
            const adjustments = this.adjustments();
            return this.baseGoals().map((goal) => ({
                ...goal,
                value: Math.min(
                    goal.max,
                    Math.max(0, goal.value + (adjustments[goal.id] ?? 0)),
                ),
            }));
        },
        { debugName: "goalsWidget.goals" },
    );
    protected readonly average = computed(
        () => {
            const goals = this.goals();
            if (goals.length === 0) {
                return 0;
            }
            const total = goals.reduce(
                (sum, goal) => sum + (goal.value / goal.max) * 100,
                0,
            );
            return Math.round(total / goals.length);
        },
        { debugName: "goalsWidget.average" },
    );
    protected readonly hasAdjustments = computed(
        () => Object.keys(this.adjustments()).length > 0,
        { debugName: "goalsWidget.hasAdjustments" },
    );

    protected advance(): void {
        const next: Record<string, number> = { ...this.adjustments() };
        for (const goal of this.baseGoals()) {
            next[goal.id] = (next[goal.id] ?? 0) + GOAL_PROGRESS_STEP;
        }
        this.adjustments.set(next);
    }

    protected reset(): void {
        this.adjustments.set({});
    }
}
