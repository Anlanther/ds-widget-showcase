import { Component, inject, output } from "@angular/core";
import { DsToggle } from "@design-system/forms";
import {
    HostCommandService,
    HostCommandType,
} from "@interop/interop";
import type { ShowcaseConsoleStatus } from "../../models/showcase-console.model";
import { statusFromCommandResult } from "../../utils/showcase-console.utils";

@Component({
    selector: "app-console-navigation-lock",
    imports: [DsToggle],
    templateUrl: "./console-navigation-lock.html",
    styleUrl: "./console-navigation-lock.scss",
})
export class ConsoleNavigationLock {
    private readonly hostCommands = inject(HostCommandService);

    protected readonly connected = this.hostCommands.connected;
    protected readonly navigationLocked = this.hostCommands.navigationLocked;
    readonly status = output<ShowcaseConsoleStatus>();

    protected onNavigationLockChange(locked: boolean): void {
        const result = this.hostCommands.execute({
            type: HostCommandType.NavigationSetLocked,
            locked,
        });
        this.status.emit(
            statusFromCommandResult(
                result,
                locked ? "Navigation locked" : "Navigation unlocked",
            ),
        );
    }
}
