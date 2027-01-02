import { Component, computed, inject, input } from "@angular/core";
import { DsSize } from "@design-system/tokens";
import { DS_STEPPER } from "./stepper.token";

/** Step definition and content panel used inside a stepper. */
@Component({
    selector: "ds-step",
    templateUrl: "./step.html",
    styleUrl: "./step.scss",
    host: {
        "[attr.hidden]": "active() ? null : ''",
        "[attr.data-ds-density]": "size() ?? null",
    },
})
export class DsStep {
    private readonly stepper = inject(DS_STEPPER, { optional: true });

    /** Visible step label. */
    readonly label = input.required<string>();
    /** Supporting text under the label. */
    readonly description = input<string | undefined>(undefined);
    /** Icon name shown in the indicator instead of the number. */
    readonly icon = input<string | undefined>(undefined);
    /** Shows an Optional marker. */
    readonly optional = input<boolean>(false);
    /** Marks the step completed. */
    readonly completed = input<boolean>(false);
    /** Shows failed validation feedback without blocking navigation by itself. */
    readonly invalid = input<boolean>(false);
    /** Prevents activation. */
    readonly disabled = input<boolean>(false);
    /** Inherits the surrounding density when omitted; set sm, md, or lg to apply a local density scale. */
    readonly size = input<DsSize | undefined>(undefined);

    protected readonly active = computed(() =>
        this.stepper ? this.stepper.isStepActive(this) : true,
    );
}
