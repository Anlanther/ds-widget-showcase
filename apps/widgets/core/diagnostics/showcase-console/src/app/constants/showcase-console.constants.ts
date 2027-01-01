import type { DsSelectOption } from "@design-system/forms";
import type {
    HostNotificationSurface,
    HostNotificationVariant,
} from "@interop/interop";

export const SHOWCASE_CONSOLE_NOTIFICATION_VARIANTS: readonly HostNotificationVariant[] =
    ["neutral", "info", "success", "warning", "danger"];

export const SHOWCASE_CONSOLE_VARIANT_OPTIONS: readonly DsSelectOption[] = [
    { value: "neutral", label: "Neutral" },
    { value: "info", label: "Info" },
    { value: "success", label: "Success" },
    { value: "warning", label: "Warning" },
    { value: "danger", label: "Danger" },
];

export const SHOWCASE_CONSOLE_SURFACE_OPTIONS: readonly DsSelectOption[] = [
    { value: "both", label: "Bell and snackbar" },
    { value: "bell", label: "Bell only" },
    { value: "snackbar", label: "Snackbar only" },
];

export const SHOWCASE_CONSOLE_DEFAULT_VARIANT: HostNotificationVariant = "info";

export const SHOWCASE_CONSOLE_DEFAULT_SURFACE: HostNotificationSurface = "both";

export const SHOWCASE_CONSOLE_ACCESS_LEVEL_OPTIONS: readonly DsSelectOption[] =
    [
        { value: "visible", label: "Visible" },
        { value: "readOnly", label: "Read-only" },
        { value: "locked", label: "Locked" },
        { value: "hidden", label: "Hidden" },
    ];

export function isShowcaseConsoleNotificationVariant(
    value: unknown,
): value is HostNotificationVariant {
    return (
        typeof value === "string" &&
        SHOWCASE_CONSOLE_NOTIFICATION_VARIANTS.includes(
            value as HostNotificationVariant,
        )
    );
}
