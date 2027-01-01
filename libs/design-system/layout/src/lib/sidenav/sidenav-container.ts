import {
    Component,
    computed,
    input,
    model,
} from "@angular/core";
import { DsSize } from "@design-system/tokens";

export type DsSidenavMode = "over" | "push" | "side";
export type DsSidenavPosition = "start" | "end";

/** Responsive navigation shell pairing a sidenav aside with main content. */
@Component({
    selector: "ds-sidenav-container",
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
    /** Open state; supports two-way binding. */
    readonly opened = model<boolean>(false);
    /** Sidenav mode. */
    readonly mode = input<DsSidenavMode>("over");
    /** Sidenav position at start or end. */
    readonly position = input<DsSidenavPosition>("start");
    /** Inherits the surrounding density when omitted; set sm, md, or lg to apply a local density scale. */
    readonly size = input<DsSize | undefined>(undefined);
    /** Accessible label on the aside. */
    readonly ariaLabel = input<string>("Navigation");
    /** Accessible label on the backdrop button. */
    readonly closeLabel = input<string>("Close navigation");
    /** Sets the sidenav width custom property on the aside. */
    readonly width = input<string | undefined>(undefined);
    /** Backdrop is shown only when opened in over mode. */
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
