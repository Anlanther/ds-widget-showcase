import {
    Component,
    computed,
    inject,
    input,
    linkedSignal,
} from "@angular/core";
import { ShowcaseStateService } from "../../../../../../libs/shared-state/src";
import type { WidgetActionHandler } from "../../../../../../libs/shared-state/src";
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
    DEFAULT_GOALS_WIDGET_STATE,
    GOAL_PROGRESS_STEP,
} from "../constants/goals.constants";
import type { GoalsWidgetState } from "../models/goal-item.model";

@Component({
    selector: "app-goals-widget",
    imports: [
        DsCard,
        DsCardFooter,
        DsCardHeaderAction,
        DsBadge,
        DsButton,
        DsProgress,
    ],
    templateUrl: "./goals-widget.html",
    styleUrl: "./goals-widget.scss",
})
export class GoalsWidget {
    private readonly showcaseState = inject(ShowcaseStateService);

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
        this.showcaseState.selectWidgetState<GoalsWidgetState>(
            this.widgetId,
            this.workspaceId,
        );

    protected readonly adjustments = linkedSignal<
        GoalsWidgetState | undefined,
        Record<string, number>
    >({
        source: this.hostState,
        computation: () => ({}),
    });
    protected readonly baseGoals = computed(
        () => this.hostState()?.goals ?? DEFAULT_GOALS_WIDGET_STATE.goals,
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
            next[goal.id] = (next[goal.id] ?? 0) + GOAL_PROGRESS_STEP;
        }
        this.adjustments.set(next);
    }

    protected reset(): void {
        this.adjustments.set({});
    }
}
