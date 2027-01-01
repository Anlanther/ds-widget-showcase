import type { Meta, StoryObj } from "@storybook/angular-vite";
import { DsSlider } from "./slider";

const meta: Meta<DsSlider> = {
    title: "Forms/Slider",
    component: DsSlider,
    args: {
        label: "Volume",
        value: 40,
        min: 0,
        max: 100,
        step: 1,
        range: false,
        showValue: true,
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
        value: { control: "object" },
    },
};

export default meta;
type Story = StoryObj<DsSlider>;

export const Default: Story = {};

export const Range: Story = {
    args: {
        label: "Price range",
        range: true,
        value: [25, 75],
        showValue: true,
    },
};

export const WithError: Story = {
    args: {
        label: "Budget",
        value: 0,
        invalid: true,
        error: "Budget must be greater than zero.",
    },
};

export const Disabled: Story = {
    args: { disabled: true },
};
