import { Component, computed, inject, output, signal } from "@angular/core";
import { DsButton } from "@design-system/ui";
import { DsInput, DsSelect } from "@design-system/forms";
import type { DsSelectValue } from "@design-system/forms";
import {
    HostCommandService,
    HostCommandType,
} from "@interop/interop";
import type {
    HostNotificationSurface,
    HostNotificationVariant,
} from "@interop/interop";
import {
    SHOWCASE_CONSOLE_DEFAULT_SURFACE,
    SHOWCASE_CONSOLE_DEFAULT_VARIANT,
    SHOWCASE_CONSOLE_SURFACE_OPTIONS,
    SHOWCASE_CONSOLE_VARIANT_OPTIONS,
    isShowcaseConsoleNotificationVariant,
} from "../../constants/showcase-console.constants";
import {
    isShowcaseConsoleNotificationSurface,
    type ShowcaseConsoleStatus,
} from "../../models/showcase-console.model";
import { statusFromCommandResult } from "../../utils/showcase-console.utils";

@Component({
    selector: "app-console-notifications",
    imports: [DsButton, DsInput, DsSelect],
    templateUrl: "./console-notifications.html",
    styleUrl: "./console-notifications.scss",
})
export class ConsoleNotifications {
    private readonly hostCommands = inject(HostCommandService);

    protected readonly connected = this.hostCommands.connected;
    protected readonly variantOptions = SHOWCASE_CONSOLE_VARIANT_OPTIONS;
    protected readonly surfaceOptions = SHOWCASE_CONSOLE_SURFACE_OPTIONS;
    protected readonly notificationTitle = signal("", {
        debugName: "showcaseConsole.notificationTitle",
    });
    protected readonly notificationMessage = signal("", {
        debugName: "showcaseConsole.notificationMessage",
    });
    protected readonly notificationVariant = signal<HostNotificationVariant>(
        SHOWCASE_CONSOLE_DEFAULT_VARIANT,
        { debugName: "showcaseConsole.notificationVariant" },
    );
    protected readonly notificationSurface = signal<HostNotificationSurface>(
        SHOWCASE_CONSOLE_DEFAULT_SURFACE,
        { debugName: "showcaseConsole.notificationSurface" },
    );
    protected readonly canSendNotification = computed(
        () => this.connected() && this.notificationMessage().trim().length > 0,
        { debugName: "showcaseConsole.canSendNotification" },
    );
    readonly status = output<ShowcaseConsoleStatus>();

    protected onVariantChange(value: DsSelectValue): void {
        if (isShowcaseConsoleNotificationVariant(value)) {
            this.notificationVariant.set(value);
        }
    }

    protected onSurfaceChange(value: DsSelectValue): void {
        if (isShowcaseConsoleNotificationSurface(value)) {
            this.notificationSurface.set(value);
        }
    }

    protected sendNotification(): void {
        const message = this.notificationMessage().trim();
        if (!message) {
            return;
        }
        const title = this.notificationTitle().trim() || undefined;
        const result = this.hostCommands.execute({
            type: HostCommandType.NotificationShow,
            notification: {
                title,
                message,
                variant: this.notificationVariant(),
                surface: this.notificationSurface(),
            },
        });
        if (result.ok) {
            this.notificationMessage.set("");
        }
        this.status.emit(statusFromCommandResult(result, "Notification sent"));
    }
}
