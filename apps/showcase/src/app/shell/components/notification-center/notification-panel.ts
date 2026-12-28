import { TitleCasePipe } from "@angular/common";
import { Component, inject } from "@angular/core";
import { DsDatePipe } from "@design-system/pipes";
import {
    DsBadge,
    DsButton,
    DsEmptyState,
    DsIconButton,
} from "@design-system/ui";
import { NotificationCenterService } from "../../../core/state/notification-center.service";

@Component({
    selector: "app-notification-panel",
    imports: [
        DsDatePipe,
        TitleCasePipe,
        DsBadge,
        DsButton,
        DsEmptyState,
        DsIconButton,
    ],
    templateUrl: "./notification-panel.html",
    styleUrl: "./notification-panel.scss",
})
export class NotificationPanel {
    private readonly center = inject(NotificationCenterService);

    protected readonly notifications = this.center.notifications;
    protected readonly unreadCount = this.center.unreadCount;

    protected markRead(id: string): void {
        this.center.markRead(id);
    }

    protected markAllRead(): void {
        this.center.markAllRead();
    }

    protected remove(id: string): void {
        this.center.remove(id);
    }

    protected clear(): void {
        this.center.clear();
    }
}
