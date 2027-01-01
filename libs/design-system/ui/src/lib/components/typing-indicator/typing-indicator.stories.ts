import type { Meta, StoryObj } from "@storybook/angular-vite";
import { DsTypingIndicator } from "./typing-indicator";

const meta: Meta<DsTypingIndicator> = {
    title: "Components/Typing Indicator",
    component: DsTypingIndicator,
    args: {
        variant: "dots",
        label: "Assistant is typing",
    },
    argTypes: {
        variant: { control: "inline-radio", options: ["dots", "caret"] },
        size: {
            control: "select",
            options: ["inherit", "sm", "md", "lg"],
            mapping: { inherit: undefined },
        },
    },
};

export default meta;
type Story = StoryObj<DsTypingIndicator>;

export const Dots: Story = {};

export const Caret: Story = {
    args: { variant: "caret", label: "Assistant is responding" },
};
