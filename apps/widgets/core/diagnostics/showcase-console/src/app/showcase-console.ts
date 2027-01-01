import { Component, inject, input, signal } from "@angular/core";
import { DsBanner } from "@design-system/ui";
import { HostCommandService } from "@interop/interop";
import type { WidgetHostInputs } from "@shared-state/shared-state";
import { WidgetContent } from "@widget-frame/widget-frame";
import { ConsoleAccess } from "./components/console-access/console-access";
import { ConsoleNavigate } from "./components/console-navigate/console-navigate";
import { ConsoleNavigationLock } from "./components/console-navigation-lock/console-navigation-lock";
import { ConsoleNotifications } from "./components/console-notifications/console-notifications";
import type { ShowcaseConsoleStatus } from "./models/showcase-console.model";

@Component({
    selector: "app-showcase-console",
    imports: [
        WidgetContent,
        DsBanner,
        ConsoleAccess,
        ConsoleNavigate,
        ConsoleNavigationLock,
        ConsoleNotifications,
    ],
    templateUrl: "./showcase-console.html",
    styleUrl: "./showcase-console.scss",
    host: {
        "data-test": "sconsole-root",
    },
})
export class ShowcaseConsole {
    private readonly hostCommands = inject(HostCommandService);

    readonly host = input.required<WidgetHostInputs>();
    protected readonly connected = this.hostCommands.connected;
    protected readonly status = signal<ShowcaseConsoleStatus | null>(null, {
        debugName: "showcaseConsole.status",
    });

    protected onStatus(status: ShowcaseConsoleStatus | null): void {
        this.status.set(status);
    }
}
