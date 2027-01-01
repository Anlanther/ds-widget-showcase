import {
    Component,
    computed,
    inject,
    linkedSignal,
    output,
} from "@angular/core";
import { DsButton } from "@design-system/ui";
import { DsSelect } from "@design-system/forms";
import type { DsSelectOption, DsSelectValue } from "@design-system/forms";
import { HostCommandService, HostCommandType } from "@interop/interop";
import type { HostAppTarget, HostCommandResult } from "@interop/interop";
import type { ShowcaseConsoleStatus } from "../../models/showcase-console.model";
import { statusFromCommandResult } from "../../utils/showcase-console.utils";

@Component({
    selector: "app-console-navigate",
    imports: [DsButton, DsSelect],
    templateUrl: "./console-navigate.html",
    styleUrl: "./console-navigate.scss",
})
export class ConsoleNavigate {
    private readonly hostCommands = inject(HostCommandService);

    protected readonly connected = this.hostCommands.connected;
    protected readonly apps = this.hostCommands.apps;
    readonly status = output<ShowcaseConsoleStatus | null>();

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

    protected onAppSelect(value: DsSelectValue): void {
        if (typeof value === "string") {
            this.selectedAppId.set(value);
            this.status.emit(null);
        }
    }

    protected onWorkspaceSelect(value: DsSelectValue): void {
        if (typeof value === "string") {
            this.selectedWorkspaceId.set(value);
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

    private report(result: HostCommandResult, successMessage: string): void {
        this.status.emit(statusFromCommandResult(result, successMessage));
    }
}
