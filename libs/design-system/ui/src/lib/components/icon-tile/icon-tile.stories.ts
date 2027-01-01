import type { Meta, StoryObj } from "@storybook/angular-vite";
import { DsIconTile } from "./icon-tile";

const meta: Meta<DsIconTile> = {
    title: "Components/Icon Tile",
    component: DsIconTile,
    args: {
        icon: "sparkles",
        tone: "primary",
        scale: "md",
    },
    argTypes: {
        icon: { control: "text" },
        tone: {
            control: "select",
            options: [
                "neutral",
                "primary",
                "success",
                "warning",
                "danger",
                "info",
                "outline",
            ],
        },
        scale: { control: "select", options: ["sm", "md", "lg"] },
        size: {
            control: "select",
            options: ["inherit", "sm", "md", "lg"],
            mapping: { inherit: undefined },
        },
        label: { control: "text" },
    },
};

export default meta;
type Story = StoryObj<DsIconTile>;

export const Primary: Story = {};

export const Neutral: Story = {
    args: { icon: "grid", tone: "neutral" },
};

export const Success: Story = {
    args: { icon: "check", tone: "success" },
};

export const Warning: Story = {
    args: { icon: "alert-triangle", tone: "warning" },
};

export const Danger: Story = {
    args: { icon: "trash", tone: "danger" },
};

export const Outline: Story = {
    args: { icon: "star", tone: "outline" },
};

export const Small: Story = {
    args: { icon: "plus", scale: "sm" },
};

export const Large: Story = {
    args: { icon: "alert-triangle", tone: "danger", scale: "lg" },
};
