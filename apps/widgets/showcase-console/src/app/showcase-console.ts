import {
    Component,
    computed,
    inject,
    input,
    linkedSignal,
    signal,
} from "@angular/core";
import {
    DsBadge,
    DsBadgeVariant,
    DsBanner,
    DsButton,
    DsCardIconTone,
} from "@design-system/ui";
import { DsInput, DsSelect, DsToggle } from "@design-system/forms";
import type { DsSelectOption, DsSelectValue } from "@design-system/forms";
import { HostCommandService, HostCommandType } from "@interop/interop";
import type {
    HostAppTarget,
    HostCommandResult,
    HostNotificationSurface,
    HostNotificationVariant,
} from "@interop/interop";
import type { WidgetActionHandler } from "@shared-state/shared-state";
import { WidgetFrame, WidgetFrameHeader } from "@widget-frame/widget-frame";
import {
    SHOWCASE_CONSOLE_DEFAULT_SURFACE,
    SHOWCASE_CONSOLE_DEFAULT_VARIANT,
    SHOWCASE_CONSOLE_SURFACE_OPTIONS,
    SHOWCASE_CONSOLE_VARIANT_OPTIONS,
    isShowcaseConsoleNotificationVariant,
} from "./constants/showcase-console.constants";
import { isShowcaseConsoleNotificationSurface } from "./models/showcase-console.model";
import type { ShowcaseConsoleStatus } from "./models/showcase-console.model";

@Component({
    selector: "app-showcase-console",
    imports: [
        DsBadge,
        DsBanner,
        DsButton,
        DsInput,
        DsSelect,
        DsToggle,
        WidgetFrame,
        WidgetFrameHeader,
    ],
    templateUrl: "./showcase-console.html",
    styleUrl: "./showcase-console.scss",
})
export class ShowcaseConsole {
    private readonly host = inject(HostCommandService);

    readonly title = input.required<string>();
    readonly subtitle = input<string | undefined>(undefined);
    readonly icon = input<string | undefined>(undefined);
    readonly iconTone = input<DsCardIconTone>("primary");
    readonly badge = input<string | undefined>(undefined);
    readonly badgeVariant = input<DsBadgeVariant>("neutral");
    readonly tags = input<readonly string[]>([]);
    readonly cols = input<number | undefined>(undefined);
    readonly rows = input<number | undefined>(undefined);
    readonly manageable = input<boolean>(false);
    readonly widgetId = input.required<string>();
    readonly workspaceId = input.required<string>();
    readonly appId = input.required<string>();
    readonly onAction = input<WidgetActionHandler | undefined>(undefined);

    protected readonly connected = this.host.connected;
    protected readonly apps = this.host.apps;
    protected readonly navigationLocked = this.host.navigationLocked;
    protected readonly variantOptions = SHOWCASE_CONSOLE_VARIANT_OPTIONS;
    protected readonly surfaceOptions = SHOWCASE_CONSOLE_SURFACE_OPTIONS;

    protected readonly selectedAppId = linkedSignal<
        readonly HostAppTarget[],
        string | null
    >({
        source: this.apps,
        computation: (apps, previous) => {
            const previousId = previous?.value ?? null;
            if (previousId && apps.some((app) => app.appId === previousId)) {
                return previousId;
            }
            return apps[0]?.appId ?? null;
        },
        debugName: "showcaseConsole.selectedAppId",
    });
    protected readonly selectedApp = computed<HostAppTarget | undefined>(
        () =>
            this.apps().find((app) => app.appId === this.selectedAppId()) ??
            this.apps()[0],
        { debugName: "showcaseConsole.selectedApp" },
    );
    protected readonly selectedWorkspaceId = linkedSignal<
        HostAppTarget | undefined,
        string | null
    >({
        source: this.selectedApp,
        computation: (app, previous) => {
            const previousId = previous?.value ?? null;
            if (
                previousId &&
                app?.workspaces.some((workspace) => workspace.id === previousId)
            ) {
                return previousId;
            }
            return app?.workspaces[0]?.id ?? null;
        },
        debugName: "showcaseConsole.selectedWorkspaceId",
    });
    protected readonly appOptions = computed<readonly DsSelectOption[]>(
        () =>
            this.apps().map((app) => ({
                value: app.appId,
                label: app.name,
                icon: app.icon,
            })),
        { debugName: "showcaseConsole.appOptions" },
    );
    protected readonly workspaceOptions = computed<readonly DsSelectOption[]>(
        () =>
            (this.selectedApp()?.workspaces ?? []).map((workspace) => ({
                value: workspace.id,
                label: workspace.label,
            })),
        { debugName: "showcaseConsole.workspaceOptions" },
    );

    protected readonly notificationTitle = signal("", {
        debugName: "showcaseConsole.notificationTitle",
    });
    protected readonly notificationMessage = signal("", {
        debugName: "showcaseConsole.notificationMessage",
    });
    protected readonly notificationVariant = signal<HostNotificationVariant>(
        SHOWCASE_CONSOLE_DEFAULT_VARIANT,
        {
            debugName: "showcaseConsole.notificationVariant",
        },
    );
    protected readonly notificationSurface = signal<HostNotificationSurface>(
        SHOWCASE_CONSOLE_DEFAULT_SURFACE,
        {
            debugName: "showcaseConsole.notificationSurface",
        },
    );
    protected readonly status = signal<ShowcaseConsoleStatus | null>(null, {
        debugName: "showcaseConsole.status",
    });
    protected readonly canSendNotification = computed(
        () => this.connected() && this.notificationMessage().trim().length > 0,
        { debugName: "showcaseConsole.canSendNotification" },
    );

    protected requestEdit(): void {
        this.onAction()?.({ type: "edit" });
    }

    protected requestRemove(): void {
        this.onAction()?.({ type: "remove" });
    }

    protected onAppSelect(value: DsSelectValue): void {
        if (typeof value === "string") {
            this.selectedAppId.set(value);
            this.status.set(null);
        }
    }

    protected onWorkspaceSelect(value: DsSelectValue): void {
        if (typeof value === "string") {
            this.selectedWorkspaceId.set(value);
        }
    }

    protected onNavigationLockChange(locked: boolean): void {
        const result = this.host.execute({
            type: HostCommandType.NavigationSetLocked,
            locked,
        });
        this.report(
            result,
            locked ? "Navigation locked" : "Navigation unlocked",
        );
    }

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

    protected openApp(): void {
        const app = this.selectedApp();
        if (!app) {
            return;
        }
        const workspaceId = this.selectedWorkspaceId() ?? undefined;
        const result = this.host.execute({
            type: HostCommandType.AppOpen,
            appId: app.appId,
            workspaceId,
        });
        const workspace = app.workspaces.find(
            (candidate) => candidate.id === workspaceId,
        );
        this.report(
            result,
            workspace
                ? `Opened ${app.name} in ${workspace.label}`
                : `Opened ${app.name}`,
        );
    }

    protected sendNotification(): void {
        const message = this.notificationMessage().trim();
        if (!message) {
            return;
        }
        const title = this.notificationTitle().trim() || undefined;
        const result = this.host.execute({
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
        this.report(result, "Notification sent");
    }

    private report(result: HostCommandResult, successMessage: string): void {
        this.status.set(
            result.ok
                ? { ok: true, message: successMessage }
                : { ok: false, message: result.reason },
        );
    }
}
