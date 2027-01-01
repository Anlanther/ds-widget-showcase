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
    title: "Tree/Checkbox tree summary",
    parameters: {
        docs: {
            description: {
                component: `\`ds-checkbox-tree-summary\` from \`@design-system/tree\` renders a grouped summary of selected checkbox tree leaves with per-root expand and collapse controls.

### When to use

- Use to review and expand selected items grouped by root, including standalone summaries or \`showSummary\` inside \`ds-checkbox-tree\` and \`ds-tree-select\`.

### When not to use

- Use \`ds-checkbox-tree\` or \`ds-tree-select\` for the selection controls themselves, and \`ds-list\` or \`ds-badge\` for unrelated summaries.

### How to use

- Set \`selection\` (grouped by root id), \`emptyText\`, \`viewLabel\`, and \`hideLabel\`; it has no projection slots.
- Leave \`size\` unset to inherit the surrounding density, or set \`sm\`, \`md\`, or \`lg\` for a local override.

### Related

- libs/design-system/tree/docs/design-system-components-checkbox-tree.md`,
            },
        },
    },
    component: DsCheckboxTreeSummary,
    args: {
        selection: SELECTION,
        emptyText: "No filters selected",
        viewLabel: "View",
        hideLabel: "Hide",
    },
    argTypes: {
        size: {
            control: "select",
            options: ["inherit", "sm", "md", "lg"],
            mapping: { inherit: undefined },
        },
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
