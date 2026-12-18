import { Component, computed, input, linkedSignal } from "@angular/core";
import type { WidgetActionHandler } from "@showcase/state";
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
    readonly widgetId = input.required<string>();
    readonly workspaceId = input.required<string>();
    readonly onAction = input<WidgetActionHandler | undefined>(undefined);

    protected readonly query = linkedSignal<string | undefined, string>({
        source: this.preset,
        computation: () => "",
    });
    protected readonly note = linkedSignal<string | undefined, string>({
        source: this.preset,
        computation: () => "",
    });
    private readonly followed = linkedSignal<
        string | undefined,
        ReadonlySet<string>
    >({
        source: this.preset,
        computation: () => new Set<string>(),
    });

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
        this.onAction()?.({ type: "notify", message: TEAM_INVITE_NOTE });
    }
}
