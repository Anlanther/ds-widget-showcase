import type { Meta, StoryObj } from "@storybook/angular-vite";
import { DsCheckboxTreeSummary } from "./checkbox-tree-summary";
import type { DsCheckboxTreeSelection } from "../../checkbox-tree.types";

const SELECTION: DsCheckboxTreeSelection = {
    electronics: [
        {
            id: "galaxy-s23",
            name: "Galaxy S23",
            rootId: "electronics",
            rootName: "Electronics",
        },
        {
            id: "pixel-8",
            name: "Pixel 8",
            rootId: "electronics",
            rootName: "Electronics",
        },
    ],
    furniture: [
        {
            id: "office-chair",
            name: "Office",
            rootId: "furniture",
            rootName: "Furniture",
        },
    ],
};

const meta: Meta<DsCheckboxTreeSummary> = {
    title: "Forms/Checkbox tree summary",
    component: DsCheckboxTreeSummary,
    args: {
        selection: SELECTION,
        emptyText: "No filters selected",
        viewLabel: "View",
        hideLabel: "Hide",
        size: "md",
    },
    argTypes: {
        size: { control: "select", options: ["sm", "md", "lg"] },
        selection: { control: "object" },
    },
};

export default meta;
type Story = StoryObj<DsCheckboxTreeSummary>;

export const Default: Story = {};

export const Empty: Story = {
    args: { selection: {} },
};

export const Small: Story = {
    args: { size: "sm" },
};

export const Large: Story = {
    args: { size: "lg" },
};
