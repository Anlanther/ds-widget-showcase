import type { Meta, StoryObj } from "@storybook/angular-vite";
import { DsDragHandle } from "./drag-handle";

const meta: Meta<DsDragHandle> = {
    title: "Components/DragHandle",
    component: DsDragHandle,
    args: {
        label: "Move item",
        title: "Drag to reorder",
        active: false,
        disabled: false,
    },
    argTypes: {
        size: {
            control: "select",
            options: ["inherit", "sm", "md", "lg"],
            mapping: { inherit: undefined },
        },
    },
};

export default meta;
type Story = StoryObj<DsDragHandle>;

export const Default: Story = {};

export const Decorative: Story = {
    args: {
        label: "",
        title: "",
    },
};

export const Active: Story = {
    args: {
        active: true,
    },
};

export const Disabled: Story = {
    args: {
        disabled: true,
    },
};

export const Small: Story = {
    args: {
        size: "sm",
    },
};

export const Large: Story = {
    args: {
        size: "lg",
    },
};
