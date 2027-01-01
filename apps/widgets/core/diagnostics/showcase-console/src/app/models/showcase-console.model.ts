import type {
    HostNotificationSurface,
    HostRestrictedAccessLevel,
} from "@interop/interop";

export interface ShowcaseConsoleStatus {
    readonly ok: boolean;
    readonly message: string;
}

export type ShowcaseConsoleAccessLevel = "visible" | HostRestrictedAccessLevel;

export function isShowcaseConsoleNotificationSurface(
    value: unknown,
): value is HostNotificationSurface {
    return value === "bell" || value === "snackbar" || value === "both";
}

export function isShowcaseConsoleAccessLevel(
    value: unknown,
): value is ShowcaseConsoleAccessLevel {
    return (
        value === "visible" ||
        value === "readOnly" ||
        value === "locked" ||
        value === "hidden"
    );
}
