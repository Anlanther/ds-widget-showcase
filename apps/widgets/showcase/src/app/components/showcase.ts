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
    DsAvatar,
    DsBadge,
    DsBadgeVariant,
    DsButton,
    DsCard,
    DsCardFooter,
    DsCardHeaderAction,
    DsCardIconTone,
    DsIcon,
    DsIconButton,
    DsSpinner,
} from "@design-system/ui";
import { DsDivider } from "@design-system/layout";
import {
    DEFAULT_SHOWCASE_STATE,
    SHOWCASE_BADGE_REMOVED_MESSAGE,
} from "../constants/showcase.constants";
import type { ShowcaseState } from "../models/showcase.model";

@Component({
    selector: "app-showcase",
    imports: [
        DsCard,
        DsCardFooter,
        DsCardHeaderAction,
        DsAvatar,
        DsBadge,
        DsButton,
        DsDivider,
        DsIcon,
        DsIconButton,
        DsSpinner,
    ],
    templateUrl: "./showcase.html",
    styleUrl: "./showcase.scss",
})
export class Showcase {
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
        this.showcaseState.selectWidgetState<ShowcaseState>(
            this.widgetId,
            this.workspaceId,
        );

    protected readonly state = linkedSignal<
        ShowcaseState | undefined,
        ShowcaseState
    >({
        source: this.hostState,
        computation: (state) => state ?? DEFAULT_SHOWCASE_STATE,
        debugName: "showcaseWidget.state",
    });
    protected readonly lastAction = computed(() => this.state().lastAction, {
        debugName: "showcaseWidget.lastAction",
    });

    protected setAction(message: string): void {
        this.state.set({ lastAction: message });
        this.onAction()?.({ type: "notify", message });
    }

    protected onBadgeRemoved(): void {
        this.state.set({ lastAction: SHOWCASE_BADGE_REMOVED_MESSAGE });
        this.onAction()?.({
            type: "notify",
            message: SHOWCASE_BADGE_REMOVED_MESSAGE,
        });
    }
}
