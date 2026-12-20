import { Service, computed, signal } from "@angular/core";
import { DateService } from "@date-service/date-service";
import { createUuid } from "../utils/create-uuid";
import type {
    ShowcaseNotification,
    ShowcaseNotificationInput,
} from "./notification.model";

/**
 * Host-wide notification history for the tab bar notification bell.
 * State is session-only and resets on logout.
 */
@Service()
export class NotificationCenterService {
    private readonly notificationsState = signal<
        readonly ShowcaseNotification[]
    >([], { debugName: "notificationCenter.notifications" });

    readonly notifications = this.notificationsState.asReadonly();
    readonly unreadCount = computed(
        () => this.notifications().filter((item) => !item.read).length,
        { debugName: "notificationCenter.unreadCount" },
    );

    push(input: ShowcaseNotificationInput): ShowcaseNotification {
        const created: ShowcaseNotification = {
            id: createUuid(),
            title: input.title,
            message: input.message,
            variant: input.variant,
            createdAt: DateService.nowMillis(),
            read: false,
        };
        this.notificationsState.update((items) => [created, ...items]);
        return created;
    }

    markRead(id: string): void {
        this.notificationsState.update((items) =>
            items.map((item) =>
                item.id === id && !item.read ? { ...item, read: true } : item,
            ),
        );
    }

    markAllRead(): void {
        this.notificationsState.update((items) =>
            items.some((item) => !item.read)
                ? items.map((item) =>
                      item.read ? item : { ...item, read: true },
                  )
                : items,
        );
    }

    remove(id: string): void {
        this.notificationsState.update((items) =>
            items.filter((item) => item.id !== id),
        );
    }

    clear(): void {
        this.notificationsState.set([]);
    }
}
