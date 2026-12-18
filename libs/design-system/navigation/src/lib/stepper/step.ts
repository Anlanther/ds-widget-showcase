import {
    ChangeDetectionStrategy,
    Component,
    computed,
    inject,
    input,
} from "@angular/core";
import { DsSize } from "@design-system/tokens";
import { DS_STEPPER } from "./stepper.token";

@Component({
    selector: "ds-step",
    changeDetection: ChangeDetectionStrategy.OnPush,
    templateUrl: "./step.html",
    styleUrl: "./step.scss",
    host: {
        "[attr.hidden]": "active() ? null : ''",
        "[attr.data-ds-density]": "size() ?? null",
    },
})
export class DsStep {
    private readonly stepper = inject(DS_STEPPER, { optional: true });

    readonly label = input.required<string>();
    readonly description = input<string | undefined>(undefined);
    readonly icon = input<string | undefined>(undefined);
    readonly optional = input<boolean>(false);
    readonly completed = input<boolean>(false);
    readonly disabled = input<boolean>(false);
    readonly size = input<DsSize | undefined>(undefined);

    protected readonly active = computed(() =>
        this.stepper ? this.stepper.isStepActive(this) : true,
    );
}
