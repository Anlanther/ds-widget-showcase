import { computed, signal } from "@angular/core";
import type { Provider } from "@angular/core";
import { fn } from "storybook/test";
import type {
    ShowcaseNotification,
    ShowcaseNotificationInput,
} from "../../src/app/core/state/notification.model";
import { NotificationCenterService } from "../../src/app/core/state/notification-center.service";
import { DesignSystemPreferencesService } from "../../src/app/core/state/design-system-preferences.service";
import { createMockNotifications } from "../fixtures";

export interface NotificationCenterStubOptions {
    readonly notifications?: readonly ShowcaseNotification[];
}

export function createNotificationCenterServiceStub(
    options: NotificationCenterStubOptions = {},
): NotificationCenterService {
    const notificationsState = signal<readonly ShowcaseNotification[]>(
        options.notifications ?? createMockNotifications(),
    );
    const unreadCount = computed(
        () =>
            notificationsState().filter((item) => !item.read).length,
    );
    return {
        notifications: notificationsState.asReadonly(),
        unreadCount,
        push: fn((input: ShowcaseNotificationInput): ShowcaseNotification => {
            const created: ShowcaseNotification = {
                id: `notification-${notificationsState().length + 1}`,
                title: input.title,
                message: input.message,
                variant: input.variant,
                createdAt: 1767225600000,
                read: false,
            };
            notificationsState.update((items) => [created, ...items]);
            return created;
        }).mockName("notificationCenter.push"),
        markRead: fn((id: string) => {
            notificationsState.update((items) =>
                items.map((item) =>
                    item.id === id ? { ...item, read: true } : item,
                ),
            );
        }).mockName("notificationCenter.markRead"),
        markAllRead: fn(() => {
            notificationsState.update((items) =>
                items.map((item) =>
                    item.read ? item : { ...item, read: true },
                ),
            );
        }).mockName("notificationCenter.markAllRead"),
        remove: fn((id: string) => {
            notificationsState.update((items) =>
                items.filter((item) => item.id !== id),
            );
        }).mockName("notificationCenter.remove"),
        clear: fn(() => {
            notificationsState.set([]);
        }).mockName("notificationCenter.clear"),
    } as unknown as NotificationCenterService;
}

export function createDesignSystemPreferencesServiceStub(): DesignSystemPreferencesService {
    return {
        error: signal<string | null>(null).asReadonly(),
        setTheme: fn().mockName("preferences.setTheme"),
        setColorScheme: fn().mockName("preferences.setColorScheme"),
        setDensity: fn().mockName("preferences.setDensity"),
        reset: fn().mockName("preferences.reset"),
        load: fn(async () => undefined).mockName("preferences.load"),
    } as unknown as DesignSystemPreferencesService;
}

export function notificationCenterStoryProviders(
    options: NotificationCenterStubOptions = {},
): Provider[] {
    return [
        {
            provide: NotificationCenterService,
            useValue: createNotificationCenterServiceStub(options),
        },
    ];
}

export function designSystemPreferencesStoryProviders(): Provider[] {
    return [
        {
            provide: DesignSystemPreferencesService,
            useValue: createDesignSystemPreferencesServiceStub(),
        },
    ];
}
