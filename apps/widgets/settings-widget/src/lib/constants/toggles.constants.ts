import { ToggleItem } from "../models/toggle-item.model";

export const TOGGLES_BY_PRESET: Readonly<
    Record<string, readonly ToggleItem[]>
> = {
    analytics: [
        {
            id: "page-views",
            label: "Page analytics",
            description: "Collect aggregate page views across the workspace.",
            defaultChecked: true,
        },
        {
            id: "session-replay",
            label: "Session replay",
            description: "Record anonymized session interactions for review.",
            defaultChecked: false,
        },
        {
            id: "cookies",
            label: "Preference cookies",
            description: "Store interface preferences on this device.",
            defaultChecked: true,
        },
    ],
    foundations: [
        {
            id: "auto-sync",
            label: "Auto-sync tokens",
            description:
                "Pull token updates from the design source automatically.",
            defaultChecked: true,
        },
        {
            id: "grid-overlay",
            label: "Show grid overlay",
            description: "Overlay an 8px rhythm grid on component previews.",
            defaultChecked: false,
        },
        {
            id: "strict-spacing",
            label: "Strict spacing",
            description: "Snap all spacing values to the active density scale.",
            defaultChecked: true,
        },
    ],
    roles: [
        {
            id: "two-factor",
            label: "Require two-factor",
            description:
                "Enforce two-factor authentication for privileged roles.",
            defaultChecked: true,
        },
        {
            id: "guest-invites",
            label: "Guest invitations",
            description: "Allow members to invite external guests.",
            defaultChecked: false,
        },
        {
            id: "approvals",
            label: "Approval workflow",
            description: "Require review before access changes take effect.",
            defaultChecked: true,
        },
    ],
};
