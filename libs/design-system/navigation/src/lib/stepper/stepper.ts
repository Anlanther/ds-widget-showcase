import {
    Component,
    ElementRef,
    computed,
    contentChildren,
    forwardRef,
    input,
    model,
    output,
    viewChildren,
} from "@angular/core";
import { DsSize } from "@design-system/tokens";
import { DsIcon } from "@design-system/ui";
import { DsStep } from "./step";
import { DS_STEPPER, DsStepperController } from "./stepper.token";

export type DsStepperOrientation = "horizontal" | "vertical";
export type DsStepperLayout = "stacked" | "rail";

/** Multi-step navigation shell that coordinates projected step children. */
@Component({
    selector: "ds-stepper",
    imports: [DsIcon],
    providers: [
        {
            provide: DS_STEPPER,
            useExisting: forwardRef(() => DsStepper),
        },
    ],
    templateUrl: "./stepper.html",
    styleUrl: "./stepper.scss",
    host: {
        "[attr.data-ds-density]": "size() ?? null",
    },
})
export class DsStepper implements DsStepperController {
    private readonly steps = contentChildren(DsStep);
    private readonly headerButtons =
        viewChildren<ElementRef<HTMLButtonElement>>("headerButton");

    /** Active step index; supports two-way binding. */
    readonly activeIndex = model<number>(0);
    /** Step navigation orientation for the stacked layout. */
    readonly orientation = input<DsStepperOrientation>("horizontal");
    /** Navigation placement; rail puts a vertical step list beside the content above md. */
    readonly layout = input<DsStepperLayout>("stacked");
    /** Later steps require earlier steps to be completed. */
    readonly linear = input<boolean>(false);
    /** Renders connectors between steps. */
    readonly showConnector = input<boolean>(true);
    /** Inherits the surrounding density when omitted; set sm, md, or lg to apply a local density scale. */
    readonly size = input<DsSize | undefined>(undefined);
    /** Accessible label for the step navigation; default Progress. */
    readonly ariaLabel = input<string>("Progress");

    readonly stepChange = output<DsStep>();

    protected readonly effectiveOrientation = computed<DsStepperOrientation>(
        () => (this.layout() === "rail" ? "vertical" : this.orientation()),
    );

    isStepActive(step: unknown): boolean {
        return this.indexOf(step) === this.activeIndex();
    }

    isStepCompleted(step: unknown): boolean {
        const index = this.indexOf(step);
        const target = step as DsStep;
        return target.completed() || (index >= 0 && index < this.activeIndex());
    }

    canActivateStep(step: unknown): boolean {
        const index = this.indexOf(step);
        return this.canActivateIndex(index);
    }

    next(): void {
        this.activateIndex(this.activeIndex() + 1);
    }

    previous(): void {
        this.activateIndex(this.activeIndex() - 1);
    }

    reset(): void {
        this.activateIndex(0);
    }

    protected isCompleted(index: number): boolean {
        const step = this.steps()[index];
        return (
            Boolean(step) && (step.completed() || index < this.activeIndex())
        );
    }

    protected stateFor(index: number): "active" | "completed" | "upcoming" {
        if (index === this.activeIndex()) {
            return "active";
        }
        return this.isCompleted(index) ? "completed" : "upcoming";
    }

    protected canActivateIndex(index: number): boolean {
        const list = this.steps();
        const step = list[index];
        if (!step || step.disabled()) {
            return false;
        }
        if (index < 0 || index >= list.length) {
            return false;
        }
        if (!this.linear()) {
            return true;
        }
        if (index <= this.activeIndex()) {
            return true;
        }
        for (let i = 0; i < index; i += 1) {
            if (!list[i].completed()) {
                return false;
            }
        }
        return true;
    }

    protected onHeaderClick(index: number): void {
        this.activateIndex(index);
    }

    protected onHeaderKeydown(event: KeyboardEvent, index: number): void {
        const enabled = this.steps()
            .map((step, stepIndex) =>
                this.canActivateIndex(stepIndex) ? stepIndex : -1,
            )
            .filter((stepIndex) => stepIndex >= 0);
        if (enabled.length === 0) {
            return;
        }

        let targetIndex: number;
        switch (event.key) {
            case "ArrowRight":
            case "ArrowDown": {
                targetIndex = this.relativeEnabled(enabled, index, 1);
                break;
            }
            case "ArrowLeft":
            case "ArrowUp": {
                targetIndex = this.relativeEnabled(enabled, index, -1);
                break;
            }
            case "Home": {
                targetIndex = enabled[0];
                break;
            }
            case "End": {
                targetIndex = enabled[enabled.length - 1];
                break;
            }
            default:
                return;
        }

        event.preventDefault();
        if (targetIndex >= 0) {
            this.headerButtons()[targetIndex]?.nativeElement.focus();
        }
    }

    private activateIndex(index: number): void {
        const step = this.steps()[index];
        if (!step || !this.canActivateIndex(index)) {
            return;
        }
        if (this.activeIndex() === index) {
            return;
        }
        this.activeIndex.set(index);
        this.stepChange.emit(step);
    }

    private relativeEnabled(
        enabled: readonly number[],
        current: number,
        delta: number,
    ): number {
        const position = enabled.indexOf(current);
        const start = position >= 0 ? position : 0;
        const next = (start + delta + enabled.length) % enabled.length;
        return enabled[next];
    }

    private indexOf(step: unknown): number {
        return this.steps().indexOf(step as DsStep);
    }
}
