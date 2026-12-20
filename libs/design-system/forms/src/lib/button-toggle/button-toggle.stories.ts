import type { Meta, StoryObj } from "@storybook/angular-vite";
import { DsButtonToggleGroup } from "./button-toggle";

const meta: Meta<DsButtonToggleGroup> = {
    title: "Forms/Button Toggle",
    component: DsButtonToggleGroup,
    args: {
        label: "Text alignment",
        value: "left",
        selectionMode: "single",
        orientation: "horizontal",
        size: "md",
        disabled: false,
        required: false,
        invalid: false,
        options: [
            { value: "left", label: "Left", icon: "chevron-left" },
            { value: "center", label: "Center" },
            { value: "right", label: "Right", icon: "chevron-right" },
        ],
    },
    argTypes: {
        selectionMode: { control: "inline-radio", options: ["single", "multiple"] },
        orientation: { control: "inline-radio", options: ["horizontal", "vertical"] },
        size: { control: "select", options: ["sm", "md", "lg"] },
        options: { control: "object" },
        value: { control: "object" },
    },
};

export default meta;
type Story = StoryObj<DsButtonToggleGroup>;

export const Default: Story = {};

export const Vertical: Story = {
    args: { orientation: "vertical" },
};

export const Multiple: Story = {
    args: {
        label: "Formatting",
        selectionMode: "multiple",
        value: ["bold"],
        options: [
            { value: "bold", label: "Bold" },
            { value: "italic", label: "Italic" },
            { value: "underline", label: "Underline" },
        ],
    },
};

export const WithError: Story = {
    args: { value: null, error: "Pick an alignment." },
};
