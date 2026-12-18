import { Component, computed, input, linkedSignal } from "@angular/core";
import type { WidgetActionHandler } from "@showcase/state";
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
import { GOALS_BY_PRESET } from "../constants/goals.constants";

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
    readonly title = input.required<string>();
    readonly subtitle = input<string | undefined>(undefined);
    readonly icon = input<string | undefined>(undefined);
    readonly iconTone = input<DsCardIconTone>("primary");
    readonly badge = input<string | undefined>(undefined);
    readonly badgeVariant = input<DsBadgeVariant>("neutral");
    readonly preset = input<string | undefined>(undefined);
    readonly widgetId = input.required<string>();
    readonly workspaceId = input.required<string>();
    readonly onAction = input<WidgetActionHandler | undefined>(undefined);

    protected readonly adjustments = linkedSignal<
        string | undefined,
        Record<string, number>
    >({
        source: this.preset,
        computation: () => ({}),
    });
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
