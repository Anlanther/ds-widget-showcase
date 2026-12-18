import type { DsCardIconTone } from "@design-system/ui";

export interface ActivityEvent {
    readonly id: string;
    readonly title: string;
    readonly description: string;
    readonly time: string;
    readonly icon: string;
    readonly tone: DsCardIconTone;
    readonly unread?: boolean;
}

export interface ActivityWidgetState {
    readonly events: readonly ActivityEvent[];
    readonly cleared?: boolean;
}
