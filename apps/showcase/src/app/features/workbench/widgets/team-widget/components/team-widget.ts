import {
    ChangeDetectionStrategy,
    Component,
    computed,
    input,
    signal,
} from "@angular/core";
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
    MEMBERS_BY_PRESET,
    TEAM_FOLLOW_ADDED_NOTE,
    TEAM_FOLLOW_REMOVED_NOTE,
    TEAM_INVITE_NOTE,
} from "../constants/team-members.constants";

@Component({
    selector: "app-team-widget",
    changeDetection: ChangeDetectionStrategy.OnPush,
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
    readonly title = input.required<string>();
    readonly subtitle = input<string | undefined>(undefined);
    readonly icon = input<string | undefined>(undefined);
    readonly iconTone = input<DsCardIconTone>("primary");
    readonly badge = input<string | undefined>(undefined);
    readonly badgeVariant = input<DsBadgeVariant>("neutral");
    readonly preset = input<string | undefined>(undefined);

    protected readonly query = signal("");
    protected readonly note = signal("");
    private readonly followed = signal<ReadonlySet<string>>(new Set<string>());

    protected readonly filteredMembers = computed(() => {
        const members =
            MEMBERS_BY_PRESET[this.preset() ?? "studio"] ??
            MEMBERS_BY_PRESET["studio"];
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
    }
}
