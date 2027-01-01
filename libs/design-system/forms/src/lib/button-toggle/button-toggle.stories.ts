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
        disabled: false,
        required: false,
        invalid: false,
        options: [
            {
                value: "left",
                label: "Left",
                icon: "chevron-left",
                testId: "alignment-left",
            },
            { value: "center", label: "Center", testId: "alignment-center" },
            {
                value: "right",
                label: "Right",
                icon: "chevron-right",
                testId: "alignment-right",
            },
        ],
    },
    argTypes: {
        selectionMode: {
            control: "inline-radio",
            options: ["single", "multiple"],
        },
        orientation: {
            control: "inline-radio",
            options: ["horizontal", "vertical"],
        },
        size: {
            control: "select",
            options: ["inherit", "sm", "md", "lg"],
            mapping: { inherit: undefined },
        },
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

export const RequiredSelection: Story = {
    args: { allowDeselect: false },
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
