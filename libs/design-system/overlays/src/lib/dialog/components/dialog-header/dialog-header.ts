import { Component, computed, input, output } from "@angular/core";
import { DsHeader, DsHeaderAction, DsIconButton } from "@design-system/ui";

@Component({
    selector: "ds-dialog-header",
    imports: [DsHeader, DsHeaderAction, DsIconButton],
    templateUrl: "./dialog-header.html",
    styleUrl: "./dialog-header.scss",
})
export class DsDialogHeader {
    readonly heading = input<string | undefined>(undefined);
    readonly description = input<string | undefined>(undefined);
    readonly headingId = input.required<string>();
    readonly descriptionId = input.required<string>();
    readonly hasHeaderAction = input<boolean>(false);
    readonly canMaximize = input<boolean>(false);
    readonly maximized = input<boolean>(false);
    readonly maximizeLabel = input<string>("Maximize dialog");
    readonly restoreLabel = input<string>("Restore dialog");
    readonly showClose = input<boolean>(true);
    readonly closeLabel = input<string>("Close dialog");

    readonly maximizeToggled = output<void>();
    readonly closeRequested = output<void>();

    protected readonly maximizeButtonLabel = computed(
        () => (this.maximized() ? this.restoreLabel() : this.maximizeLabel()),
        { debugName: "dialog.maximizeButtonLabel" },
    );
    protected readonly maximizeButtonIcon = computed(
        () => (this.maximized() ? "minimize" : "maximize"),
        { debugName: "dialog.maximizeButtonIcon" },
    );
}
