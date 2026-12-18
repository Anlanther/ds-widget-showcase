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
    DEFAULT_SHOWCASE_WIDGET_STATE,
    SHOWCASE_BADGE_REMOVED_MESSAGE,
} from "../constants/showcase-widget.constants";
import type { ShowcaseWidgetState } from "../models/showcase-widget.model";

@Component({
    selector: "app-showcase-widget",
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
    templateUrl: "./showcase-widget.html",
    styleUrl: "./showcase-widget.scss",
})
export class ShowcaseWidget {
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
        this.showcaseState.selectWidgetState<ShowcaseWidgetState>(
            this.widgetId,
            this.workspaceId,
        );

    protected readonly state = linkedSignal<
        ShowcaseWidgetState | undefined,
        ShowcaseWidgetState
    >({
        source: this.hostState,
        computation: (state) => state ?? DEFAULT_SHOWCASE_WIDGET_STATE,
    });
    protected readonly lastAction = computed(() => this.state().lastAction);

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
