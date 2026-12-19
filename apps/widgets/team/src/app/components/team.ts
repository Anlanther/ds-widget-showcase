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
} from "@design-system/ui";
import { DsInput } from "@design-system/forms";
import {
    DEFAULT_TEAM_STATE,
    TEAM_FOLLOW_ADDED_NOTE,
    TEAM_FOLLOW_REMOVED_NOTE,
    TEAM_INVITE_NOTE,
} from "../constants/team-members.constants";
import type { TeamState } from "../models/team-member.model";

@Component({
    selector: "app-team",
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
    templateUrl: "./team.html",
    styleUrl: "./team.scss",
})
export class Team {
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
        this.showcaseState.selectWidgetState<TeamState>(
            this.widgetId,
            this.workspaceId,
        );

    protected readonly query = linkedSignal<TeamState | undefined, string>({
        source: this.hostState,
        computation: (state) => state?.query ?? "",
        debugName: "teamWidget.query",
    });
    protected readonly note = linkedSignal<TeamState | undefined, string>({
        source: this.hostState,
        computation: (state) => state?.note ?? "",
        debugName: "teamWidget.note",
    });
    private readonly followed = linkedSignal<
        TeamState | undefined,
        ReadonlySet<string>
    >({
        source: this.hostState,
        computation: (state) => new Set<string>(state?.followed ?? []),
        debugName: "teamWidget.followed",
    });

    protected readonly filteredMembers = computed(
        () => {
            const members =
                this.hostState()?.members ?? DEFAULT_TEAM_STATE.members;
            const term = this.query().trim().toLowerCase();
            if (!term) {
                return members;
            }
            return members.filter(
                (member) =>
                    member.name.toLowerCase().includes(term) ||
                    member.role.toLowerCase().includes(term),
            );
        },
        { debugName: "teamWidget.filteredMembers" },
    );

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
