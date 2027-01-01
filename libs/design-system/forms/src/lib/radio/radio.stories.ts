import type { Meta, StoryObj } from "@storybook/angular-vite";
import { DsRadioGroup } from "./radio";

const meta: Meta<DsRadioGroup> = {
    title: "Forms/Radio Group",
    component: DsRadioGroup,
    args: {
        label: "Notification frequency",
        value: "weekly",
        orientation: "vertical",
        required: true,
        disabled: false,
        invalid: false,
        options: [
            { value: "daily", label: "Daily" },
            { value: "weekly", label: "Weekly", description: "Every Monday morning." },
            { value: "monthly", label: "Monthly" },
            { value: "never", label: "Never", disabled: true },
        ],
    },
    argTypes: {
        orientation: { control: "inline-radio", options: ["vertical", "horizontal"] },
        size: {
            control: "select",
            options: ["inherit", "sm", "md", "lg"],
            mapping: { inherit: undefined },
        },
        options: { control: "object" },
    },
};

export default meta;
type Story = StoryObj<DsRadioGroup>;

export const Default: Story = {};

export const Horizontal: Story = {
    args: { orientation: "horizontal" },
};

export const WithError: Story = {
    args: {
        value: null,
        error: "Choose a notification frequency.",
    },
};
