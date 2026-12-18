import { ChangeDetectionStrategy, Component, Directive, input } from "@angular/core";
import { DsSize } from "@design-system/tokens";

export type DsToolbarVariant = "default" | "flat" | "raised" | "sunken";

@Directive({
    selector: "[dsToolbarStart]",
})
export class DsToolbarStart {}

@Directive({
    selector: "[dsToolbarCenter]",
})
export class DsToolbarCenter {}

@Directive({
    selector: "[dsToolbarEnd]",
})
export class DsToolbarEnd {}

@Component({
    selector: "ds-toolbar",
    changeDetection: ChangeDetectionStrategy.OnPush,
    templateUrl: "./toolbar.html",
    styleUrl: "./toolbar.scss",
    host: {
        "[attr.data-ds-density]": "size() ?? null",
    },
})
export class DsToolbar {
    readonly variant = input<DsToolbarVariant>("default");
    readonly size = input<DsSize | undefined>(undefined);
    readonly ariaLabel = input<string>("Toolbar");
    readonly sticky = input<boolean>(false);
}
