import {
    ChangeDetectionStrategy,
    Component,
    computed,
    input,
    signal,
} from "@angular/core";
import {
    DsAvatar,
    DsAvatarStatus,
    DsAvatarTone,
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
import { DsInput } from "@design-system/ui/forms";

interface TeamMember {
    readonly id: string;
    readonly name: string;
    readonly role: string;
    readonly status: DsAvatarStatus;
    readonly tone: DsAvatarTone;
    readonly badge?: string;
    readonly badgeVariant?: DsBadgeVariant;
}

const MEMBERS_BY_PRESET: Readonly<Record<string, readonly TeamMember[]>> = {
    studio: [
        {
            id: "maya",
            name: "Maya Chen",
            role: "Design lead",
            status: "online",
            tone: "primary",
            badge: "Owner",
            badgeVariant: "primary",
        },
        {
            id: "jonas",
            name: "Jonas Weber",
            role: "Product designer",
            status: "away",
            tone: "info",
            badge: "Editor",
            badgeVariant: "neutral",
        },
        {
            id: "priya",
            name: "Priya Nair",
            role: "Frontend engineer",
            status: "online",
            tone: "success",
            badge: "Editor",
            badgeVariant: "neutral",
        },
        {
            id: "leo",
            name: "Leo Santos",
            role: "Content strategist",
            status: "offline",
            tone: "warning",
            badge: "Viewer",
            badgeVariant: "outline",
        },
    ],
    atlas: [
        {
            id: "maya",
            name: "Maya Chen",
            role: "Design lead",
            status: "online",
            tone: "primary",
            badge: "Owner",
            badgeVariant: "primary",
        },
        {
            id: "noah",
            name: "Noah Williams",
            role: "Staff engineer",
            status: "online",
            tone: "info",
            badge: "Maintainer",
            badgeVariant: "info",
        },
        {
            id: "sofia",
            name: "Sofia Rossi",
            role: "Product manager",
            status: "away",
            tone: "success",
            badge: "Editor",
            badgeVariant: "neutral",
        },
    ],
    directory: [
        {
            id: "maya",
            name: "Maya Chen",
            role: "Design lead",
            status: "online",
            tone: "primary",
            badge: "Owner",
            badgeVariant: "primary",
        },
        {
            id: "noah",
            name: "Noah Williams",
            role: "Staff engineer",
            status: "online",
            tone: "info",
            badge: "Maintainer",
            badgeVariant: "info",
        },
        {
            id: "priya",
            name: "Priya Nair",
            role: "Frontend engineer",
            status: "online",
            tone: "success",
            badge: "Editor",
            badgeVariant: "neutral",
        },
        {
            id: "sofia",
            name: "Sofia Rossi",
            role: "Product manager",
            status: "away",
            tone: "warning",
            badge: "Editor",
            badgeVariant: "neutral",
        },
        {
            id: "jonas",
            name: "Jonas Weber",
            role: "Product designer",
            status: "offline",
            tone: "info",
            badge: "Viewer",
            badgeVariant: "outline",
        },
        {
            id: "aiko",
            name: "Aiko Tanaka",
            role: "UX researcher",
            status: "online",
            tone: "danger",
            badge: "Viewer",
            badgeVariant: "outline",
        },
    ],
};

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
            this.note.set("Removed from followed people");
        } else {
            next.add(id);
            this.note.set("Added to followed people");
        }
        this.followed.set(next);
    }

    protected invite(): void {
        this.note.set("Invite link ready to share");
    }
}
