import {
    ChangeDetectionStrategy,
    Component,
    computed,
    input,
    signal,
} from "@angular/core";
import {
    DsBadge,
    DsBadgeVariant,
    DsButton,
    DsCard,
    DsCardFooter,
    DsCardHeaderAction,
    DsCardIconTone,
    DsIcon,
} from "@design-system/ui";

interface ActivityEvent {
    readonly id: string;
    readonly title: string;
    readonly description: string;
    readonly time: string;
    readonly icon: string;
    readonly tone: DsCardIconTone;
    readonly unread?: boolean;
}

const EVENTS_BY_PRESET: Readonly<Record<string, readonly ActivityEvent[]>> = {
    analytics: [
        {
            id: "export",
            title: "Export completed",
            description: "Weekly traffic report is ready to download.",
            time: "2 min ago",
            icon: "download",
            tone: "success",
            unread: true,
        },
        {
            id: "goal",
            title: "Goal updated",
            description: "Monthly sessions target raised to 50k.",
            time: "1 hr ago",
            icon: "target",
            tone: "info",
        },
        {
            id: "sync",
            title: "Data source synced",
            description: "Analytics connection refreshed successfully.",
            time: "3 hrs ago",
            icon: "refresh",
            tone: "primary",
        },
    ],
    atlas: [
        {
            id: "review",
            title: "Review requested",
            description: "Maya requested review on Card states.",
            time: "10 min ago",
            icon: "edit",
            tone: "warning",
            unread: true,
        },
        {
            id: "release",
            title: "Release published",
            description: "Atlas v1.4 shipped to production.",
            time: "Yesterday",
            icon: "zap",
            tone: "success",
        },
        {
            id: "comment",
            title: "Comment resolved",
            description: "Token naming thread was resolved.",
            time: "Yesterday",
            icon: "check",
            tone: "info",
        },
    ],
    directory: [
        {
            id: "join",
            title: "New teammate joined",
            description: "Priya Nair joined the Product team.",
            time: "Today",
            icon: "user",
            tone: "success",
            unread: true,
        },
        {
            id: "profile",
            title: "Profile updated",
            description: "Noah changed their role to Maintainer.",
            time: "Yesterday",
            icon: "edit",
            tone: "info",
        },
        {
            id: "welcome",
            title: "Welcome pack sent",
            description: "Onboarding checklist shared with two new teammates.",
            time: "2 days ago",
            icon: "mail",
            tone: "primary",
        },
    ],
    roles: [
        {
            id: "approved",
            title: "Access approved",
            description: "Editor role approved for 3 members.",
            time: "1 hr ago",
            icon: "shield",
            tone: "success",
            unread: true,
        },
        {
            id: "policy",
            title: "Policy updated",
            description: "Two-factor requirement expanded to all admins.",
            time: "2 days ago",
            icon: "lock",
            tone: "warning",
        },
        {
            id: "revoked",
            title: "Guest removed",
            description: "External access revoked for 2 guests.",
            time: "3 days ago",
            icon: "trash",
            tone: "danger",
        },
    ],
};

@Component({
    selector: "app-activity-widget",
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [
        DsCard,
        DsCardFooter,
        DsCardHeaderAction,
        DsBadge,
        DsButton,
        DsIcon,
    ],
    templateUrl: './activity-widget.html',
    styleUrl: './activity-widget.scss',
})
export class ActivityWidget {
    readonly title = input.required<string>();
    readonly subtitle = input<string | undefined>(undefined);
    readonly icon = input<string | undefined>(undefined);
    readonly iconTone = input<DsCardIconTone>("primary");
    readonly badge = input<string | undefined>(undefined);
    readonly badgeVariant = input<DsBadgeVariant>("neutral");
    readonly preset = input<string | undefined>(undefined);

    protected readonly cleared = signal(false);
    protected readonly events = computed(
        () =>
            EVENTS_BY_PRESET[this.preset() ?? "analytics"] ??
            EVENTS_BY_PRESET["analytics"],
    );

    protected markAllRead(): void {
        this.cleared.set(true);
    }
}
