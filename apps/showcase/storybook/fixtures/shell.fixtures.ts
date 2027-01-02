import type { ShellTab } from "../../src/app/shell/models/shell-tab.model";
import type { ShowcaseNotification } from "../../src/app/core/state/notification.model";
import { createMockTabConfig } from "./workbench.fixtures";

export function createMockShellTab(overrides: Partial<ShellTab> = {}): ShellTab {
    return {
        ...createMockTabConfig(),
        slug: "core-dashboard",
        ...overrides,
    };
}

export function createMockNotification(
    overrides: Partial<ShowcaseNotification> = {},
): ShowcaseNotification {
    return {
        id: "notification-1",
        title: "Workspace saved",
        message: "The Typical Dashboard layout was saved.",
        variant: "success",
        createdAt: 1767225600000,
        read: false,
        ...overrides,
    };
}

export function createMockNotifications(): readonly ShowcaseNotification[] {
    return [
        createMockNotification(),
        createMockNotification({
            id: "notification-2",
            title: "Widget unavailable",
            message: "Core Chart is disabled in the active release catalogue.",
            variant: "warning",
            createdAt: 1767225000000,
            read: true,
        }),
        createMockNotification({
            id: "notification-3",
            message: "A widget published a message on the shared channel.",
            variant: "info",
            createdAt: 1767224400000,
            read: false,
        }),
    ];
}
