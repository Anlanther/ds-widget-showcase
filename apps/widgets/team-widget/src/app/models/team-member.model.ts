import type {
    DsAvatarStatus,
    DsAvatarTone,
    DsBadgeVariant,
} from "@design-system/ui";

export interface TeamMember {
    readonly id: string;
    readonly name: string;
    readonly role: string;
    readonly status: DsAvatarStatus;
    readonly tone: DsAvatarTone;
    readonly badge?: string;
    readonly badgeVariant?: DsBadgeVariant;
}

export interface TeamWidgetState {
    readonly members: readonly TeamMember[];
    readonly query?: string;
    readonly followed?: readonly string[];
    readonly note?: string;
}
