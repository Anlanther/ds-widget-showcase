import type { HostNotificationSurface } from "@interop/interop";

export interface ShowcaseConsoleStatus {
    readonly ok: boolean;
    readonly message: string;
}

export function isShowcaseConsoleNotificationSurface(
    value: unknown,
): value is HostNotificationSurface {
    return value === "bell" || value === "snackbar" || value === "both";
}
