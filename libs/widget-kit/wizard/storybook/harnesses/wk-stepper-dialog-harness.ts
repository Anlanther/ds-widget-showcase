import {
    Component,
    computed,
    input,
    model,
    output,
    signal,
} from "@angular/core";
import type { DsStepperLayout } from "@design-system/navigation";
import {
    WkStepContent,
    WkStepDefinition,
    WkStepperDialog,
    WkStepperFlow,
} from "../../src/index";

@Component({
    selector: "wk-stepper-dialog-harness",
    imports: [WkStepperDialog, WkStepContent],
    template: `
        <button
            type="button"
            data-test="wkwizard-story-open"
            (click)="open.set(true)"
        >
            Open wizard
        </button>
        <wk-stepper-dialog
            [(open)]="open"
            [heading]="heading()"
            [description]="description()"
            [flow]="flow"
            [busy]="busy()"
            [error]="error()"
            [layout]="layout()"
            [initialWidth]="560"
            (cancelled)="cancelled.emit()"
            (submitted)="submitted.emit()"
        >
            <ng-template wkStepContent="details">
                <label>
                    Name
                    <input
                        data-test="wkwizard-story-name"
                        [value]="name()"
                        (input)="setName($event)"
                    />
                </label>
            </ng-template>
            <ng-template wkStepContent="plan">
                <label>
                    Plan
                    <select
                        data-test="wkwizard-story-plan"
                        [value]="plan()"
                        (change)="setPlan($event)"
                    >
                        <option value="basic">Basic</option>
                        <option value="pro">Pro</option>
                    </select>
                </label>
            </ng-template>
            <ng-template wkStepContent="review">
                <p>Name: {{ name() || "Not set" }}</p>
                <p>Plan: {{ plan() }}</p>
            </ng-template>
        </wk-stepper-dialog>
    `,
})
export class WkStepperDialogHarness {
    readonly heading = input("Create workspace");
    readonly description = input(
        "Configure a workspace across a few guided steps.",
    );
    readonly busy = input(false);
    readonly error = input<string | undefined>(undefined);
    readonly attemptOnOpen = input(false);
    readonly layout = input<DsStepperLayout>("stacked");

    readonly open = model(true);
    readonly cancelled = output<void>();
    readonly submitted = output<void>();

    protected readonly name = signal("");
    protected readonly plan = signal("basic");
    private readonly stepDefinitions = computed<readonly WkStepDefinition[]>(
        () => [
            {
                id: "details",
                label: "Details",
                description: "Workspace name",
                validate: () => this.name().trim().length > 0,
            },
            {
                id: "plan",
                label: "Plan",
                description: "Choose a plan",
                validate: () => this.plan() !== "",
            },
            {
                id: "review",
                label: "Review",
                description: "Confirm and finish",
            },
        ],
    );
    protected readonly flow = new WkStepperFlow({
        steps: () => this.stepDefinitions(),
        isDirty: () => this.name().trim().length > 0,
    });

    constructor() {
        if (this.attemptOnOpen()) {
            this.flow.next();
        }
    }

    protected setName(event: Event): void {
        this.name.set((event.target as HTMLInputElement).value);
    }

    protected setPlan(event: Event): void {
        this.plan.set((event.target as HTMLSelectElement).value);
    }
}
