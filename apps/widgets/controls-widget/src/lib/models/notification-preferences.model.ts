export interface NotificationPreferences {
    readonly priority: string;
    readonly channel: string;
    readonly threshold: number;
    readonly digest: boolean;
    readonly topics: readonly string[];
}
