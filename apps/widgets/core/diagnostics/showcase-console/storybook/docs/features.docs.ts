export const FEATURES: readonly string[] = [
    "Composes navigate, navigation lock, workspace access, and notification sections in one console.",
    "Navigate section lists host app targets and workspaces and executes HostCommandType.AppOpen.",
    "Navigation lock toggles HostCommandType.NavigationSetLocked and mirrors the host navigationLocked signal.",
    "Workspace access edits persisted host access policies with loading, error, and retry states.",
    "Notifications send HostCommandType.NotificationShow with title, message, variant, and surface.",
    "Shared inline status banners report success and failure results, and a warning banner shows when no host is connected.",
];

export const FEATURES_SECTION = [
    "## Features",
    "",
    ...FEATURES.map((feature) => `- ${feature}`),
].join("\n");
