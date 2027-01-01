import type { Meta, StoryObj } from "@storybook/angular-vite";
import { DsSelect } from "./select";

const meta: Meta<DsSelect> = {
    title: "Forms/Select",
    component: DsSelect,
    args: {
        label: "Environment",
        placeholder: "Select an environment",
        value: "staging",
        multiple: false,
        clearable: true,
        disabled: false,
        readonly: false,
        required: false,
        invalid: false,
        options: [
            { value: "production", label: "Production", description: "Live traffic" },
            { value: "staging", label: "Staging", description: "Pre-release checks" },
            { value: "development", label: "Development", description: "Local testing" },
            { value: "legacy", label: "Legacy", disabled: true },
        ],
    },
    argTypes: {
        size: {
            control: "select",
            options: ["inherit", "sm", "md", "lg"],
            mapping: { inherit: undefined },
        },
        options: { control: "object" },
        value: { control: "object" },
        multiple: { control: "boolean" },
    },
};

export default meta;
type Story = StoryObj<DsSelect>;

export const Default: Story = {};

export const Multiple: Story = {
    args: {
        label: "Regions",
        multiple: true,
        value: ["us-east", "eu-west"],
        options: [
            { value: "us-east", label: "US East" },
            { value: "eu-west", label: "EU West" },
            { value: "ap-south", label: "AP South" },
        ],
    },
};

export const WithError: Story = {
    args: {
        value: null,
        required: true,
        error: "Select an environment to continue.",
    },
};

export const Disabled: Story = {
    args: { disabled: true },
};
