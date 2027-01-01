import {
    Component,
    computed,
    inject,
    linkedSignal,
    output,
    signal,
} from "@angular/core";
import {
    DsBanner,
    DsBannerAction,
    DsButton,
    DsEmptyState,
} from "@design-system/ui";
import { DsInput, DsSelect } from "@design-system/forms";
import type { DsSelectOption, DsSelectValue } from "@design-system/forms";
import { HostAccessAdminService, HostCommandService } from "@interop/interop";
import type { HostAccessAppTarget } from "@interop/interop";
import { SHOWCASE_CONSOLE_ACCESS_LEVEL_OPTIONS } from "../../constants/showcase-console.constants";
import {
    isShowcaseConsoleAccessLevel,
    type ShowcaseConsoleAccessLevel,
    type ShowcaseConsoleStatus,
} from "../../models/showcase-console.model";
import {
    buildWorkspaceAccessPolicy,
    findWorkspacePolicy,
    workspacePolicyLabel,
} from "../../utils/showcase-console.utils";

@Component({
    selector: "app-console-access",
    imports: [
        DsBanner,
        DsBannerAction,
        DsButton,
        DsEmptyState,
        DsInput,
        DsSelect,
    ],
    templateUrl: "./console-access.html",
    styleUrl: "./console-access.scss",
})
export class ConsoleAccess {
    private readonly hostCommands = inject(HostCommandService);
    private readonly hostAccess = inject(HostAccessAdminService);

    protected readonly connected = this.hostCommands.connected;
    protected readonly accessLoading = this.hostAccess.loading;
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
    protected readonly accessLevelOptions =
        SHOWCASE_CONSOLE_ACCESS_LEVEL_OPTIONS;
    protected readonly accessLevel = signal<ShowcaseConsoleAccessLevel>(
        "locked",
        { debugName: "showcaseConsole.accessLevel" },
    );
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
        return findWorkspacePolicy(this.accessPolicies(), app.id, key);
    });
    protected readonly currentWorkspacePolicyLabel = computed(() =>
        workspacePolicyLabel(this.currentWorkspacePolicy()),
    );
    readonly status = output<ShowcaseConsoleStatus>();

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
        if (isShowcaseConsoleAccessLevel(value)) {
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

    protected reloadAccess(): void {
        void this.hostAccess.reload();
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
            this.status.emit({
                ok: false,
                message:
                    "Select at least one role or group for the workspace rule.",
            });
            return;
        }
        const policy = buildWorkspaceAccessPolicy(
            app.id,
            workspaceKey,
            level,
            roles,
            groups,
            this.accessReason().trim(),
        );
        const saved = await this.hostAccess.savePolicy(policy);
        this.status.emit(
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
}
