import type { HostNotificationVariant } from "@interop/interop";

export interface ShowcaseNotification {
    readonly id: string;
    readonly title?: string;
    readonly message: string;
    readonly variant: HostNotificationVariant;
    readonly createdAt: number;
    readonly read: boolean;
}

export interface ShowcaseNotificationInput {
    readonly title?: string;
    readonly message: string;
    readonly variant: HostNotificationVariant;
}
