import type { Meta, StoryObj } from "@storybook/angular-vite";
import type { DsTreeNode } from "../checkbox-tree/checkbox-tree.types";
import { DsTreeSelect } from "./tree-select";
import type { DsTreeSelectValue } from "./tree-select.types";

const NODES: readonly DsTreeNode[] = [
    {
        id: "workspace",
        name: "Workspace",
        children: [
            {
                id: "design",
                name: "Design",
                children: [
                    { id: "tokens", name: "Tokens" },
                    { id: "components", name: "Components" },
                ],
            },
            {
                id: "engineering",
                name: "Engineering",
                children: [
                    { id: "web", name: "Web app" },
                    { id: "packages", name: "Packages" },
                ],
            },
        ],
    },
    {
        id: "archive",
        name: "Archive",
        children: [{ id: "legacy", name: "Legacy" }],
    },
];

interface TreeSelectStoryArgs {
    value: DsTreeSelectValue;
    multiple: boolean;
    label: string;
    placeholder: string;
    clearable: boolean;
    showFilter: boolean;
    showSummary: boolean;
    disabled: boolean;
    readonly: boolean;
    size: "sm" | "md" | "lg";
}

const meta: Meta<TreeSelectStoryArgs> = {
    title: "Tree/Tree select",
    parameters: {
        docs: {
            description: {
                component: `\`ds-tree-select\` from \`@design-system/tree\` is a dropdown tree selector with single node or multiple leaf selection, filtering, summary, clear action, and Angular forms support.

### When to use

- Use for selecting one node or multiple leaves from a hierarchy inside a compact form field.

### When not to use

- Use \`ds-select\` for flat option lists, \`ds-autocomplete\` for typed flat filtering, and \`ds-checkbox-tree\` when the hierarchy should remain visible.
- Use \`ds-tree\` for editing or reordering.

### How to use

- Set \`nodes\`, two-way \`value\`, \`expandedIds\`, \`query\`, and \`open\`, plus \`multiple\`, \`label\`, \`hint\`, \`error\`, \`placeholder\`, \`showFilter\`, \`showSummary\`, \`showCounts\`, \`clearable\`, \`maxHeight\`, \`placement\`, and form state inputs; listen to \`changed\`, \`opened\`, \`closed\`, and \`cleared\`.
- It has no projection slots and implements \`ControlValueAccessor\`.
- Leave \`size\` unset to inherit the surrounding density, or set \`sm\`, \`md\`, or \`lg\` for a local override.

### Related

- libs/design-system/tree/docs/design-system-components-checkbox-tree.md`,
            },
        },
    },
    args: {
        value: "components",
        multiple: false,
        label: "Area",
        placeholder: "Select an area",
        clearable: true,
        showFilter: true,
        showSummary: false,
        disabled: false,
        readonly: false,
    },
    argTypes: {
        size: {
            control: "select",
            options: ["inherit", "sm", "md", "lg"],
            mapping: { inherit: undefined },
        },
        value: { control: "object" },
    },
    render: (args) => ({
        props: {
            ...args,
            nodes: NODES,
            expandedIds: ["workspace", "design", "engineering"],
        },
        moduleMetadata: { imports: [DsTreeSelect] },
        template: `
            <ds-tree-select
                [nodes]="nodes"
                [(value)]="value"
                [(expandedIds)]="expandedIds"
                [multiple]="multiple"
                [label]="label"
                [placeholder]="placeholder"
                [clearable]="clearable"
                [showFilter]="showFilter"
                [showSummary]="showSummary"
                [disabled]="disabled"
                [readonly]="readonly"
                [size]="size"
            />
        `,
    }),
};

export default meta;
type Story = StoryObj<TreeSelectStoryArgs>;

export const Default: Story = {};

export const Multiple: Story = {
    args: {
        multiple: true,
        value: ["tokens", "web"],
        showSummary: true,
    },
};

export const Empty: Story = {
    args: { value: null },
};

export const Disabled: Story = {
    args: { disabled: true },
};

export const Readonly: Story = {
    args: { readonly: true },
};

export const Compact: Story = {
    args: { size: "sm" },
};
