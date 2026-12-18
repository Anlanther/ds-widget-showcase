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
} from "@design-system/ui";
import { DsInput } from "@design-system/forms";
import {
    DEFAULT_TEAM_WIDGET_STATE,
    TEAM_FOLLOW_ADDED_NOTE,
    TEAM_FOLLOW_REMOVED_NOTE,
    TEAM_INVITE_NOTE,
} from "../constants/team-members.constants";
import type { TeamWidgetState } from "../models/team-member.model";

@Component({
    selector: "app-team-widget",
    imports: [
        DsCard,
        DsCardFooter,
        DsCardHeaderAction,
        DsAvatar,
        DsBadge,
        DsButton,
        DsIcon,
        DsIconButton,
        DsInput,
    ],
    templateUrl: "./team-widget.html",
    styleUrl: "./team-widget.scss",
})
export class TeamWidget {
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
        this.showcaseState.selectWidgetState<TeamWidgetState>(
            this.widgetId,
            this.workspaceId,
        );

    protected readonly query = linkedSignal<
        TeamWidgetState | undefined,
        string
    >({
        source: this.hostState,
        computation: (state) => state?.query ?? "",
    });
    protected readonly note = linkedSignal<TeamWidgetState | undefined, string>(
        {
            source: this.hostState,
            computation: (state) => state?.note ?? "",
        },
    );
    private readonly followed = linkedSignal<
        TeamWidgetState | undefined,
        ReadonlySet<string>
    >({
        source: this.hostState,
        computation: (state) => new Set<string>(state?.followed ?? []),
    });

    protected readonly filteredMembers = computed(() => {
        const members =
            this.hostState()?.members ?? DEFAULT_TEAM_WIDGET_STATE.members;
        const term = this.query().trim().toLowerCase();
        if (!term) {
            return members;
        }
        return members.filter(
            (member) =>
                member.name.toLowerCase().includes(term) ||
                member.role.toLowerCase().includes(term),
        );
    });

    protected isFollowing(id: string): boolean {
        return this.followed().has(id);
    }

    protected toggleFollow(id: string): void {
        const next = new Set(this.followed());
        if (next.has(id)) {
            next.delete(id);
            this.note.set(TEAM_FOLLOW_REMOVED_NOTE);
        } else {
            next.add(id);
            this.note.set(TEAM_FOLLOW_ADDED_NOTE);
        }
        this.followed.set(next);
    }

    protected invite(): void {
        this.note.set(TEAM_INVITE_NOTE);
        this.onAction()?.({ type: "notify", message: TEAM_INVITE_NOTE });
    }
}
