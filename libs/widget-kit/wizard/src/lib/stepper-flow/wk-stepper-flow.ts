import { computed, signal } from "@angular/core";
import type {
    WkStepDefinition,
    WkStepperFlowOptions,
} from "./wk-stepper-flow.types";

/** Signal-based navigation and validation controller for a stepper dialog. */
export class WkStepperFlow {
    private readonly options: WkStepperFlowOptions;
    private readonly activeIndexState = signal(0);
    private readonly attemptedState = signal<ReadonlySet<string>>(new Set());

    /** Active step index. */
    readonly activeIndex = this.activeIndexState.asReadonly();
    /** Step ids that have been attempted through Next or Submit. */
    readonly attempted = this.attemptedState.asReadonly();
    /** Current step definitions in display order. */
    readonly steps = computed<readonly WkStepDefinition[]>(() =>
        this.options.steps(),
    );
    /** Number of defined steps. */
    readonly stepCount = computed(() => this.steps().length);
    /** Current step definition or null when no step exists. */
    readonly currentStep = computed<WkStepDefinition | null>(
        () => this.steps()[this.activeIndexState()] ?? null,
    );
    /** Whether the active step is the first step. */
    readonly isFirst = computed(() => this.activeIndexState() <= 0);
    /** Whether the active step is the last step. */
    readonly isLast = computed(
        () =>
            this.steps().length === 0 ||
            this.activeIndexState() >= this.steps().length - 1,
    );
    /** Whether the flow reports dirty state through the consumer callback. */
    readonly dirty = computed(() => this.options.isDirty?.() ?? false);

    constructor(options: WkStepperFlowOptions) {
        this.options = options;
    }

    /** Returns whether the step passes its validation callback. */
    isValid(stepId: string): boolean {
        const step = this.steps().find((candidate) => candidate.id === stepId);
        return step?.validate ? step.validate() : true;
    }

    /** Returns whether the step is valid for completed and linear gating. */
    isCompleted(stepId: string): boolean {
        return this.isValid(stepId);
    }

    /** Returns whether the step was attempted and is currently invalid. */
    isInvalid(stepId: string): boolean {
        return this.attemptedState().has(stepId) && !this.isValid(stepId);
    }

    /** Marks the active step attempted and advances when valid. */
    next(): boolean {
        const step = this.currentStep();
        if (!step) {
            return false;
        }
        this.markAttempted(step.id);
        if (!this.isValid(step.id) || this.isLast()) {
            return false;
        }
        this.activeIndexState.update((index) =>
            Math.min(index + 1, Math.max(0, this.steps().length - 1)),
        );
        return true;
    }

    /** Moves to the previous step when one exists. */
    previous(): void {
        this.activeIndexState.update((index) => Math.max(0, index - 1));
    }

    /** Navigates to a step while blocking forward jumps past invalid steps. */
    goTo(index: number): boolean {
        const steps = this.steps();
        if (index < 0 || index >= steps.length) {
            return false;
        }
        const current = this.activeIndexState();
        if (index > current) {
            for (let stepIndex = 0; stepIndex < index; stepIndex += 1) {
                const step = steps[stepIndex];
                if (step && !this.isValid(step.id)) {
                    this.markAttempted(step.id);
                    return false;
                }
            }
        }
        this.activeIndexState.set(index);
        return true;
    }

    /** Marks all steps attempted and returns whether the flow is valid. */
    attemptSubmit(): boolean {
        return this.steps().every((step) => {
            this.markAttempted(step.id);
            return this.isValid(step.id);
        });
    }

    /** Resets the active step and attempted state. */
    reset(): void {
        this.activeIndexState.set(0);
        this.attemptedState.set(new Set());
    }

    private markAttempted(stepId: string): void {
        this.attemptedState.update((current) => {
            if (current.has(stepId)) {
                return current;
            }
            const next = new Set(current);
            next.add(stepId);
            return next;
        });
    }
}
