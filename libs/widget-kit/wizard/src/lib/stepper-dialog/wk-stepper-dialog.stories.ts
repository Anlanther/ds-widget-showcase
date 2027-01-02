import type { Meta, StoryObj } from "@storybook/angular-vite";
import { fn } from "storybook/test";
import { WkStepperDialogHarness } from "../../../storybook/harnesses/wk-stepper-dialog-harness";

interface WizardStoryArgs {
    heading: string;
    description: string;
    busy: boolean;
    error: string | undefined;
    attemptOnOpen: boolean;
    layout: "stacked" | "rail";
}

const meta: Meta<WizardStoryArgs> = {
    title: "Widget Kit/Wizard/WkStepperDialog",
    parameters: {
        docs: {
            description: {
                component: `\`wk-stepper-dialog\` from \`@widget-kit/wizard\` combines \`ds-dialog\` and \`ds-stepper\` into a guided modal workflow with validation-gated navigation, lazy step content, and standard footer actions.

### When to use

- Use for widget-owned modal workflows that guide users through ordered steps with validation, such as order edits, configuration, routing, and report scheduling.

### When not to use

- Use \`HostCommandType.WidgetDialogOpen\` for another widget presented in a host-owned dialog, and use \`ds-tabs\` or \`ds-expansion-panel\` for non-sequential section navigation.

### How to use

- Define \`WkStepDefinition[]\` with \`validate\` callbacks and create a \`WkStepperFlow\` in the dialog component.
- Render \`wk-stepper-dialog\` with \`[(open)]\`, \`heading\`, \`description\`, \`flow\`, optional \`busy\` and \`error\`, and one \`ng-template[wkStepContent]\` per step id.
- Set \`initialWidth\` for the requested dialog width; it sets the dialog width cap as \`min(100vw - 2 * --ds-space-8, initialWidth)\` unless \`maxWidth\` overrides it.
- Set \`layout="rail"\` to place vertical steps beside the step content above \`md\`; use an \`initialWidth\` wide enough for the rail and content.
- Keep domain service calls and form state in the dialog component; inactive step templates are destroyed when switching steps.

### Related

- libs/widget-kit/wizard/docs/wizard.md`,
            },
        },
    },
    args: {
        heading: "Create workspace",
        description: "Configure a workspace across a few guided steps.",
        busy: false,
        error: undefined,
        attemptOnOpen: false,
        layout: "stacked",
    },
    argTypes: {
        error: { control: "text" },
        layout: {
            control: "inline-radio",
            options: ["stacked", "rail"],
        },
    },
    render: (args) => ({
        props: {
            ...args,
            cancelled: fn().mockName("wizard.cancelled"),
            submitted: fn().mockName("wizard.submitted"),
        },
        moduleMetadata: { imports: [WkStepperDialogHarness] },
        template: `
            <wk-stepper-dialog-harness
                [heading]="heading"
                [description]="description"
                [busy]="busy"
                [error]="error"
                [attemptOnOpen]="attemptOnOpen"
                [layout]="layout"
                (cancelled)="cancelled()"
                (submitted)="submitted()"
            />
        `,
    }),
};

export default meta;
type Story = StoryObj<WizardStoryArgs>;

export const Default: Story = {};

export const InvalidStep: Story = {
    args: { attemptOnOpen: true },
};

export const Busy: Story = {
    args: { busy: true },
};

export const ErrorBanner: Story = {
    args: { error: "The wizard could not be saved." },
};

export const RailLayout: Story = {
    args: { layout: "rail" },
};

export const MobileViewport: Story = {
    parameters: {
        viewport: { defaultViewport: "mobilePortrait" },
    },
};
