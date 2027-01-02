export interface WkStepDefinition {
    /** Stable step id used for validation and content template matching. */
    readonly id: string;
    /** Visible step label. */
    readonly label: string;
    /** Supporting text under the label. */
    readonly description?: string;
    /** Shows an Optional marker. */
    readonly optional?: boolean;
    /** Prevents activation and forward navigation. */
    readonly disabled?: boolean;
    /** Returns whether the step is valid; defaults to true. */
    readonly validate?: () => boolean;
}

export interface WkStepperFlowOptions {
    /** Step definitions in display order. */
    readonly steps: () => readonly WkStepDefinition[];
    /** Optional dirty-state check used by consumers for close confirmation. */
    readonly isDirty?: () => boolean;
}
