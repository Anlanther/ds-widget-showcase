import type { DsSelectOption } from "@design-system/forms";
import type {
    HostNotificationSurface,
    HostNotificationVariant,
} from "@shared-state/shared-state";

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
