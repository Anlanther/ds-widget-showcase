import { DEFAULT_SETTINGS_WIDGET_STATE } from "../../../../shared-state/src";
import type { SettingsWidgetState } from "../../../../shared-state/src";

export const SETTINGS_WIDGET_MOCK_STATES: Readonly<
    Record<string, SettingsWidgetState>
> = {
    analytics: DEFAULT_SETTINGS_WIDGET_STATE,
    foundations: {
        toggles: [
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
                description:
                    "Snap all spacing values to the active density scale.",
                defaultChecked: true,
            },
        ],
    },
    roles: {
        toggles: [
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
                description:
                    "Require review before access changes take effect.",
                defaultChecked: true,
            },
        ],
    },
};
