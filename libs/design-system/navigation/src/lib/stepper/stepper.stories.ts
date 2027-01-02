import type { Meta, StoryObj } from "@storybook/angular-vite";
import { DsStep } from "./step";
import { DsStepper } from "./stepper";

interface StepperStoryArgs {
    activeIndex: number;
    orientation: "horizontal" | "vertical";
    linear: boolean;
    showConnector: boolean;
    size: "sm" | "md" | "lg";
}

const meta: Meta<StepperStoryArgs> = {
    title: "Components/Stepper",
    parameters: {
        docs: {
            description: {
                component: `\`ds-stepper\` from \`@design-system/navigation\` coordinates projected \`ds-step\` children through a multi-step flow with horizontal or vertical orientation, optional linear gating, connectors, and programmatic navigation.

### When to use

- Use for guided multi-step flows such as setup wizards or checkout sequences where progress through ordered steps matters.

### When not to use

- Use \`ds-tabs\` for free navigation between peer sections, \`ds-nav-list\` for persistent navigation, and \`ds-expansion-panel\` for collapsible detail sections.

### How to use

- On \`ds-stepper\`, set two-way \`activeIndex\`, \`orientation\`, \`linear\`, \`showConnector\`, and \`ariaLabel\`; call \`next()\`, \`previous()\`, or \`reset()\` programmatically and listen to \`stepChange\`.
- Project \`ds-step\` children with \`label\`, optional \`description\`, \`icon\`, \`optional\`, \`completed\`, \`invalid\`, and \`disabled\`; bind \`completed\` to validity for linear gating and bind \`invalid\` to show failed validation feedback after an attempt.
- Leave \`size\` unset to inherit the surrounding density, or set \`sm\`, \`md\`, or \`lg\` for a local override.

### Related

- libs/design-system/navigation/docs/design-system-components-navigation.md`,
            },
        },
    },
    args: {
        activeIndex: 1,
        orientation: "horizontal",
        linear: false,
        showConnector: true,
    },
    argTypes: {
        orientation: {
            control: "inline-radio",
            options: ["horizontal", "vertical"],
        },
        size: {
            control: "select",
            options: ["inherit", "sm", "md", "lg"],
            mapping: { inherit: undefined },
        },
    },
    render: (args) => ({
        props: { ...args },
        moduleMetadata: { imports: [DsStepper, DsStep] },
        template: `
            <ds-stepper
                [(activeIndex)]="activeIndex"
                [orientation]="orientation"
                [linear]="linear"
                [showConnector]="showConnector"
                [size]="size"
            >
                <ds-step label="Account" description="Basic details" [completed]="true">
                    <p style="margin: 0;">Account details and verification.</p>
                </ds-step>
                <ds-step label="Workspace" description="Team setup">
                    <p style="margin: 0;">Workspace name, region, and defaults.</p>
                </ds-step>
                <ds-step label="Billing" description="Payment method" [optional]="true">
                    <p style="margin: 0;">Add a payment method or continue on the free plan.</p>
                </ds-step>
                <ds-step label="Review" description="Confirm and finish">
                    <p style="margin: 0;">Review everything before creating the workspace.</p>
                </ds-step>
            </ds-stepper>
        `,
    }),
};

export default meta;
type Story = StoryObj<StepperStoryArgs>;

export const Default: Story = {};

export const Vertical: Story = {
    args: { orientation: "vertical" },
};

export const Linear: Story = {
    args: { linear: true },
};

export const InvalidStep: Story = {
    render: (args) => ({
        props: { ...args },
        moduleMetadata: { imports: [DsStepper, DsStep] },
        template: `
            <ds-stepper
                [(activeIndex)]="activeIndex"
                [orientation]="orientation"
                [linear]="linear"
                [showConnector]="showConnector"
                [size]="size"
            >
                <ds-step label="Account" description="Basic details" [completed]="true">
                    <p style="margin: 0;">Account details and verification.</p>
                </ds-step>
                <ds-step label="Workspace" description="Team setup" [invalid]="true">
                    <p style="margin: 0;">Workspace name is required before continuing.</p>
                </ds-step>
                <ds-step label="Billing" description="Payment method" [optional]="true">
                    <p style="margin: 0;">Add a payment method or continue on the free plan.</p>
                </ds-step>
            </ds-stepper>
        `,
    }),
    args: { activeIndex: 1 },
};
