import {
    ChangeDetectionStrategy,
    Component,
    computed,
    input,
    model,
} from "@angular/core";
import { DsSize } from "@design-system/tokens";

export type DsSidenavMode = "over" | "push" | "side";
export type DsSidenavPosition = "start" | "end";

@Component({
    selector: "ds-sidenav-container",
    changeDetection: ChangeDetectionStrategy.OnPush,
    templateUrl: "./sidenav-container.html",
    styleUrl: "./sidenav-container.scss",
    host: {
        "[attr.data-ds-density]": "size() ?? null",
        "[attr.data-mode]": "mode()",
        "[attr.data-position]": "position()",
        "[attr.data-opened]": "opened() ? 'true' : null",
        "(document:keydown.escape)": "onEscape()",
    },
})
export class DsSidenavContainer {
    readonly opened = model<boolean>(false);
    readonly mode = input<DsSidenavMode>("over");
    readonly position = input<DsSidenavPosition>("start");
    readonly size = input<DsSize | undefined>(undefined);
    readonly ariaLabel = input<string>("Navigation");
    readonly closeLabel = input<string>("Close navigation");
    readonly width = input<string | undefined>(undefined);
    readonly backdrop = input<boolean>(true);

    protected readonly showBackdrop = computed(
        () => this.opened() && this.mode() === "over" && this.backdrop(),
    );

    open(): void {
        this.opened.set(true);
    }

    close(): void {
        this.opened.set(false);
    }

    toggle(): void {
        this.opened.set(!this.opened());
    }

    protected onEscape(): void {
        if (this.opened() && this.mode() === "over") {
            this.close();
        }
    }
}
