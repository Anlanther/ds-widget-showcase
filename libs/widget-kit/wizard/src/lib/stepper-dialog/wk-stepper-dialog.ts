import { NgTemplateOutlet } from "@angular/common";
import {
    Component,
    TemplateRef,
    computed,
    contentChildren,
    input,
    model,
    output,
    viewChild,
} from "@angular/core";
import { DsSize } from "@design-system/tokens";
import { DsInline, DsStack } from "@design-system/layout";
import {
    DsStep,
    DsStepper,
    type DsStepperLayout,
    type DsStepperOrientation,
} from "@design-system/navigation";
import {
    DsDialog,
    DsDialogFooter,
    type DsDialogDismissReason,
} from "@design-system/overlays";
import { DsBanner, DsButton } from "@design-system/ui";
import { WkStepperFlow } from "../stepper-flow/wk-stepper-flow";
import { WkStepContent } from "./wk-step-content.directive";

/** Domain-agnostic stepper dialog shell with validation-gated navigation and footer actions. */
@Component({
    selector: "wk-stepper-dialog",
    imports: [
        NgTemplateOutlet,
        DsDialog,
        DsDialogFooter,
        DsStepper,
        DsStep,
        DsBanner,
        DsButton,
        DsInline,
        DsStack,
    ],
    templateUrl: "./wk-stepper-dialog.html",
    styleUrl: "./wk-stepper-dialog.scss",
    host: {
        "[attr.data-ds-density]": "size() ?? null",
    },
})
export class WkStepperDialog {
    private readonly contents = contentChildren(WkStepContent);
    private readonly stepper = viewChild(DsStepper);

    /** Open state; supports two-way binding. */
    readonly open = model<boolean>(false);
    /** Dialog heading and accessible name. */
    readonly heading = input.required<string>();
    /** Optional dialog description. */
    readonly description = input<string | undefined>(undefined);
    /** Flow controller owning step navigation and validation gating. */
    readonly flow = input.required<WkStepperFlow>();
    /** Step navigation orientation for the stacked layout. */
    readonly orientation = input<DsStepperOrientation>("horizontal");
    /** Step navigation placement; rail puts a vertical step list beside the step content above md. */
    readonly layout = input<DsStepperLayout>("stacked");
    /** Inherits the surrounding density when omitted; set sm, md, or lg for a local scale. */
    readonly size = input<DsSize | undefined>(undefined);
    /** Optional dialog max width. */
    readonly maxWidth = input<string | undefined>(undefined);
    /** Optional initial dialog width. */
    readonly initialWidth = input<number | undefined>(undefined);
    /** Optional initial dialog height. */
    readonly initialHeight = input<number | undefined>(undefined);
    /** Shows resize handles above the small breakpoint. */
    readonly resizable = input<boolean>(false);
    /** Shows the header maximize toggle above the small breakpoint. */
    readonly maximizable = input<boolean>(false);
    /** Enables dragging through a host move handle. */
    readonly movable = input<boolean>(false);
    /** Whether the backdrop dismisses the dialog. */
    readonly closeOnBackdrop = input<boolean>(true);
    /** Whether Escape dismisses the dialog. */
    readonly closeOnEscape = input<boolean>(true);
    /** Optional guard for user-initiated closes. */
    readonly beforeClose = input<
        ((reason: DsDialogDismissReason) => boolean) | undefined
    >(undefined);
    /** Shows a save or submit loading state and disables footer actions. */
    readonly busy = input<boolean>(false);
    /** Error message rendered above the stepper. */
    readonly error = input<string | undefined>(undefined);
    /** Accessible label for the step navigation. */
    readonly stepperAriaLabel = input<string>("Progress");
    /** Cancel button label. */
    readonly cancelLabel = input<string>("Cancel");
    /** Back button label. */
    readonly backLabel = input<string>("Back");
    /** Next button label. */
    readonly nextLabel = input<string>("Next");
    /** Final submit button label. */
    readonly submitLabel = input<string>("Save");
    /** Accessible loading label shown while busy. */
    readonly busyLabel = input<string>("Saving");

    /** Emitted when the cancel action closes the dialog. */
    readonly cancelled = output<void>();
    /** Emitted when the final submit action passes validation. */
    readonly submitted = output<void>();

    protected readonly templates = computed(
        () =>
            new Map(
                this.contents().map(
                    (content) => [content.id(), content.template] as const,
                ),
            ),
    );
    protected readonly contentContext = computed(() => ({
        $implicit: this.flow(),
        flow: this.flow(),
    }));
    protected readonly resolvedMaxWidth = computed(() => {
        const explicit = this.maxWidth();
        if (explicit) {
            return explicit;
        }
        const width = this.initialWidth();
        if (
            typeof width !== "number" ||
            !Number.isFinite(width) ||
            width <= 0
        ) {
            return undefined;
        }
        return `min(100vw - var(--ds-space-8) * 2, ${Math.round(width)}px)`;
    });
    protected readonly canClose = (reason: DsDialogDismissReason): boolean => {
        if (reason !== "programmatic" && this.busy()) {
            return false;
        }
        const guard = this.beforeClose();
        return guard ? guard(reason) : true;
    };

    protected templateFor(stepId: string): TemplateRef<unknown> | undefined {
        return this.templates().get(stepId);
    }

    protected onOpenChange(open: boolean): void {
        this.open.set(open);
    }

    protected onStepIndexChange(index: number): void {
        if (!this.flow().goTo(index)) {
            this.stepper()?.activeIndex.set(this.flow().activeIndex());
        }
    }

    protected cancel(): void {
        if (this.busy()) {
            return;
        }
        this.open.set(false);
        this.cancelled.emit();
    }

    protected next(): void {
        if (this.busy()) {
            return;
        }
        this.flow().next();
    }

    protected previous(): void {
        if (this.busy()) {
            return;
        }
        this.flow().previous();
    }

    protected submit(): void {
        if (this.busy()) {
            return;
        }
        const flow = this.flow();
        if (flow.attemptSubmit()) {
            this.submitted.emit();
            return;
        }
        const firstInvalid = flow
            .steps()
            .findIndex((step) => !flow.isValid(step.id));
        if (firstInvalid >= 0 && firstInvalid < flow.activeIndex()) {
            flow.goTo(firstInvalid);
        }
    }
}
