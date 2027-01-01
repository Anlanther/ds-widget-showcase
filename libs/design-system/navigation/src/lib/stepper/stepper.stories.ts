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
    args: {
        activeIndex: 1,
        orientation: "horizontal",
        linear: false,
        showConnector: true,
    },
    argTypes: {
        orientation: { control: "inline-radio", options: ["horizontal", "vertical"] },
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
