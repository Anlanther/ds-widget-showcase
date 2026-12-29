import { Component, computed, inject } from "@angular/core";
import { DsPopover, DsPopoverHeaderMeta } from "@design-system/overlays";
import { DsBadge } from "@design-system/ui";
import { NotificationCenterService } from "../../../core/state/notification-center.service";
import { NotificationPanel } from "./notification-panel";

@Component({
    selector: "app-notification-center",
    imports: [DsBadge, DsPopover, DsPopoverHeaderMeta, NotificationPanel],
    templateUrl: "./notification-center.html",
    styleUrl: "./notification-center.scss",
})
export class NotificationCenter {
    private readonly notifications = inject(NotificationCenterService);

    protected readonly unreadCount = this.notifications.unreadCount;
    protected readonly badge = computed(() => {
        const count = this.unreadCount();
        return count > 0 ? count : undefined;
    });
    protected readonly label = computed(() => {
        const count = this.unreadCount();
        return count > 0 ? `Notifications, ${count} unread` : "Notifications";
    });
}
