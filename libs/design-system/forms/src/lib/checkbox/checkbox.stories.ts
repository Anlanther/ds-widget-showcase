import type { Meta, StoryObj } from "@storybook/angular-vite";
import { DsCheckbox } from "./checkbox";

const meta: Meta<DsCheckbox> = {
    title: "Forms/Checkbox",
    component: DsCheckbox,
    args: {
        label: "Email notifications",
        description: "Send weekly summary updates.",
        checked: true,
        indeterminate: false,
        disabled: false,
        readonly: false,
        required: false,
        invalid: false,
    },
    argTypes: {
        size: {
            control: "select",
            options: ["inherit", "sm", "md", "lg"],
            mapping: { inherit: undefined },
        },
        checked: { control: "boolean" },
        indeterminate: { control: "boolean" },
    },
};

export default meta;
type Story = StoryObj<DsCheckbox>;

export const Default: Story = {};

export const Indeterminate: Story = {
    args: { checked: false, indeterminate: true },
};

export const WithError: Story = {
    args: {
        checked: false,
        error: "You must accept the terms to continue.",
        description: undefined,
    },
};

export const WithHint: Story = {
    args: {
        checked: false,
        hint: "You can change this later in settings.",
        description: undefined,
    },
};

export const Disabled: Story = {
    args: { disabled: true },
};
