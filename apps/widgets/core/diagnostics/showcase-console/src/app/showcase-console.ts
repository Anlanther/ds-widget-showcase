import {
    Component,
    computed,
    inject,
    input,
    linkedSignal,
    signal,
} from "@angular/core";
import { DsBanner, DsButton } from "@design-system/ui";
import { DsInput, DsSelect, DsToggle } from "@design-system/forms";
import type { DsSelectOption, DsSelectValue } from "@design-system/forms";
import {
    HostAccessAdminService,
    HostCommandService,
    HostCommandType,
    hostAccessPolicyId,
} from "@interop/interop";
import type {
    HostAccessAppTarget,
    HostAccessPolicy,
    HostAppTarget,
    HostCommandResult,
    HostNotificationSurface,
    HostNotificationVariant,
    HostRestrictedAccessLevel,
} from "@interop/interop";
import type { WidgetHostInputs } from "@shared-state/shared-state";
import { WidgetContent } from "@widget-frame/widget-frame";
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
    imports: [WidgetContent, DsBanner, DsButton, DsInput, DsSelect, DsToggle],
    templateUrl: "./showcase-console.html",
    styleUrl: "./showcase-console.scss",
    host: {
        "data-test": "sconsole-root",
    },
})
export class ShowcaseConsole {
    private readonly hostCommands = inject(HostCommandService);
    private readonly hostAccess = inject(HostAccessAdminService);

    readonly host = input.required<WidgetHostInputs>();

    protected readonly connected = this.hostCommands.connected;
    protected readonly apps = this.hostCommands.apps;
    protected readonly navigationLocked = this.hostCommands.navigationLocked;
    protected readonly accessTargets = this.hostAccess.targets;
    protected readonly accessPolicies = this.hostAccess.policies;
    protected readonly accessSaving = this.hostAccess.saving;
    protected readonly accessError = this.hostAccess.error;
    protected readonly accessApps = computed<readonly HostAccessAppTarget[]>(
        () => this.accessTargets().apps,
        { debugName: "showcaseConsole.accessApps" },
    );
    protected readonly accessAppId = linkedSignal<
        readonly HostAccessAppTarget[],
        string | null
    >({
        source: this.accessApps,
        computation: (apps, previous) => {
            const previousId = previous?.value ?? null;
            if (previousId && apps.some((app) => app.id === previousId)) {
                return previousId;
            }
            return apps[0]?.id ?? null;
        },
        debugName: "showcaseConsole.accessAppId",
    });
    protected readonly accessApp = computed<HostAccessAppTarget | undefined>(
        () =>
            this.accessApps().find((app) => app.id === this.accessAppId()) ??
            this.accessApps()[0],
        { debugName: "showcaseConsole.accessApp" },
    );
    protected readonly accessWorkspaceKey = linkedSignal<
        HostAccessAppTarget | undefined,
        string | null
    >({
        source: this.accessApp,
        computation: (app, previous) => {
            const previousKey = previous?.value ?? null;
            if (
                previousKey &&
                app?.workspaces.some(
                    (workspace) => workspace.key === previousKey,
                )
            ) {
                return previousKey;
            }
            return app?.workspaces[0]?.key ?? null;
        },
        debugName: "showcaseConsole.accessWorkspaceKey",
    });
    protected readonly accessAppOptions = computed<readonly DsSelectOption[]>(
        () =>
            this.accessApps().map((app) => ({
                value: app.id,
                label: app.name,
                icon: app.icon,
            })),
        { debugName: "showcaseConsole.accessAppOptions" },
    );
    protected readonly accessWorkspaceOptions = computed<
        readonly DsSelectOption[]
    >(
        () =>
            (this.accessApp()?.workspaces ?? []).map((workspace) => ({
                value: workspace.key,
                label: workspace.label,
            })),
        { debugName: "showcaseConsole.accessWorkspaceOptions" },
    );
    protected readonly accessRoleOptions = computed<readonly DsSelectOption[]>(
        () =>
            this.hostAccess.principals().roles.map((role) => ({
                value: role,
                label: role,
            })),
        { debugName: "showcaseConsole.accessRoleOptions" },
    );
    protected readonly accessGroupOptions = computed<readonly DsSelectOption[]>(
        () =>
            this.hostAccess.principals().groups.map((group) => ({
                value: group,
                label: group,
            })),
        { debugName: "showcaseConsole.accessGroupOptions" },
    );
    protected readonly accessLevelOptions: readonly DsSelectOption[] = [
        { value: "visible", label: "Visible" },
        { value: "readOnly", label: "Read-only" },
        { value: "locked", label: "Locked" },
        { value: "hidden", label: "Hidden" },
    ];
    protected readonly accessLevel = signal<
        "visible" | HostRestrictedAccessLevel
    >("locked", { debugName: "showcaseConsole.accessLevel" });
    protected readonly accessRoles = signal<readonly string[]>([], {
        debugName: "showcaseConsole.accessRoles",
    });
    protected readonly accessGroups = signal<readonly string[]>([], {
        debugName: "showcaseConsole.accessGroups",
    });
    protected readonly accessReason = signal("", {
        debugName: "showcaseConsole.accessReason",
    });
    protected readonly currentWorkspacePolicy = computed(() => {
        const app = this.accessApp();
        const key = this.accessWorkspaceKey();
        if (!app || !key) {
            return undefined;
        }
        const id = hostAccessPolicyId({
            kind: "workspace",
            appId: app.id,
            workspaceKey: key,
        });
        return this.accessPolicies().find((policy) => policy.id === id);
    });
    protected readonly currentWorkspacePolicyLabel = computed(() => {
        const policy = this.currentWorkspacePolicy();
        if (!policy) {
            return "Default: visible";
        }
        if (policy.visibleTo) {
            return "Restricted audience";
        }
        const levels = [...new Set(policy.rules.map((rule) => rule.level))];
        return levels.length > 0 ? levels.join(", ") : "Default: visible";
    });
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
        const result = this.hostCommands.execute({
            type: HostCommandType.NavigationSetLocked,
            locked,
        });
        this.report(
            result,
            locked ? "Navigation locked" : "Navigation unlocked",
        );
    }

    protected onAccessAppSelect(value: DsSelectValue): void {
        if (typeof value === "string") {
            this.accessAppId.set(value);
        }
    }

    protected onAccessWorkspaceSelect(value: DsSelectValue): void {
        if (typeof value === "string") {
            this.accessWorkspaceKey.set(value);
        }
    }

    protected onAccessLevelChange(value: DsSelectValue): void {
        if (
            value === "visible" ||
            value === "readOnly" ||
            value === "locked" ||
            value === "hidden"
        ) {
            this.accessLevel.set(value);
        }
    }

    protected onAccessRolesChange(value: DsSelectValue): void {
        this.accessRoles.set(
            Array.isArray(value)
                ? value.filter(
                      (item): item is string => typeof item === "string",
                  )
                : [],
        );
    }

    protected onAccessGroupsChange(value: DsSelectValue): void {
        this.accessGroups.set(
            Array.isArray(value)
                ? value.filter(
                      (item): item is string => typeof item === "string",
                  )
                : [],
        );
    }

    protected async saveWorkspaceAccess(): Promise<void> {
        const app = this.accessApp();
        const workspaceKey = this.accessWorkspaceKey();
        if (!app || !workspaceKey) {
            return;
        }
        const level = this.accessLevel();
        const roles = this.accessRoles();
        const groups = this.accessGroups();
        if (level !== "visible" && roles.length === 0 && groups.length === 0) {
            this.status.set({
                ok: false,
                message:
                    "Select at least one role or group for the workspace rule.",
            });
            return;
        }
        const resource = {
            kind: "workspace" as const,
            appId: app.id,
            workspaceKey,
        };
        const reason = this.accessReason().trim();
        const policy: HostAccessPolicy = {
            id: hostAccessPolicyId(resource),
            resource,
            rules:
                level === "visible"
                    ? []
                    : [
                          {
                              level,
                              ...(roles.length > 0 ? { roles } : {}),
                              ...(groups.length > 0 ? { groups } : {}),
                              ...(reason ? { reason } : {}),
                          },
                      ],
        };
        const saved = await this.hostAccess.savePolicy(policy);
        this.status.set(
            saved
                ? { ok: true, message: "Saved workspace access policy" }
                : {
                      ok: false,
                      message:
                          this.hostAccess.error() ??
                          "Workspace access policy could not be saved.",
                  },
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
        const result = this.hostCommands.execute({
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
