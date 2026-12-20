import {
    Component,
    DestroyRef,
    ElementRef,
    computed,
    inject,
    signal,
    viewChild,
} from "@angular/core";
import { DsIconButton } from "@design-system/ui";
import { DsOverlayRef, DsOverlayService } from "@design-system/overlays";
import { NotificationCenterService } from "../../../core/state/notification-center.service";
import { NotificationPanel } from "./notification-panel";

const PANEL_ID = "showcase-notification-panel";

@Component({
    selector: "app-notification-center",
    imports: [DsIconButton],
    templateUrl: "./notification-center.html",
    styleUrl: "./notification-center.scss",
})
export class NotificationCenter {
    private readonly overlay = inject(DsOverlayService);
    private readonly notifications = inject(NotificationCenterService);
    private readonly destroyRef = inject(DestroyRef);
    private readonly trigger = viewChild("trigger", { read: ElementRef });
    private overlayRef: DsOverlayRef | null = null;

    protected readonly panelId = PANEL_ID;
    protected readonly open = signal(false, {
        debugName: "notificationCenter.open",
    });
    protected readonly unreadCount = this.notifications.unreadCount;
    protected readonly badge = computed(() => {
        const count = this.unreadCount();
        return count > 0 ? count : undefined;
    });
    protected readonly label = computed(() => {
        const count = this.unreadCount();
        return count > 0 ? `Notifications, ${count} unread` : "Notifications";
    });

    constructor() {
        this.destroyRef.onDestroy(() => {
            this.overlayRef?.close("programmatic");
            this.overlayRef = null;
        });
    }

    protected toggle(): void {
        if (this.overlayRef) {
            this.overlayRef.close("programmatic");
            return;
        }
        const anchor = this.trigger()?.nativeElement as HTMLElement | undefined;
        if (!anchor) {
            return;
        }
        this.overlayRef = this.overlay.openComponent({
            component: NotificationPanel,
            inputs: { id: PANEL_ID },
            anchor,
            placement: "bottom-end",
            zIndex: "dropdown",
            interactive: true,
            closeOnEscape: true,
            closeOnOutsidePointer: true,
            focusOnOpen: true,
            restoreFocus: true,
            setup: (componentRef) => {
                componentRef.instance.dismiss.subscribe(() => {
                    this.overlayRef?.close("programmatic");
                });
            },
            onClose: () => {
                this.overlayRef = null;
                this.open.set(false);
            },
        });
        this.open.set(true);
    }
}
