import type { Meta, StoryObj } from "@storybook/angular-vite";
import { DsCheckboxTree } from "./checkbox-tree";
import type { DsTreeNode } from "./checkbox-tree.types";

const NODES: readonly DsTreeNode[] = [
    {
        id: "electronics",
        name: "Electronics",
        children: [
            {
                id: "phones",
                name: "Phones",
                children: [
                    {
                        id: "android",
                        name: "Android",
                        children: [
                            {
                                id: "samsung",
                                name: "Samsung",
                                children: [
                                    {
                                        id: "galaxy-s23",
                                        name: "Galaxy S23",
                                    },
                                    {
                                        id: "galaxy-s24",
                                        name: "Galaxy S24",
                                    },
                                ],
                            },
                            {
                                id: "google",
                                name: "Google",
                                children: [
                                    { id: "pixel-8", name: "Pixel 8" },
                                    { id: "pixel-9", name: "Pixel 9" },
                                ],
                            },
                        ],
                    },
                    {
                        id: "ios",
                        name: "iOS",
                        children: [
                            {
                                id: "iphone",
                                name: "iPhone",
                                children: [
                                    {
                                        id: "iphone-15",
                                        name: "iPhone 15",
                                    },
                                    {
                                        id: "iphone-16",
                                        name: "iPhone 16",
                                    },
                                ],
                            },
                        ],
                    },
                ],
            },
            {
                id: "laptops",
                name: "Laptops",
                children: [
                    { id: "macbook-air", name: "MacBook Air" },
                    { id: "macbook-pro", name: "MacBook Pro" },
                    {
                        id: "thinkpad",
                        name: "ThinkPad X1",
                        disabled: true,
                    },
                ],
            },
        ],
    },
    {
        id: "furniture",
        name: "Furniture",
        children: [
            {
                id: "chairs",
                name: "Chairs",
                children: [
                    { id: "office-chair", name: "Office" },
                    { id: "lounge-chair", name: "Living Room" },
                ],
            },
        ],
    },
];

interface CheckboxTreeStoryArgs {
    nodes: readonly DsTreeNode[];
    value: string[];
    expandedIds: string[];
    query: string;
    showFilter: boolean;
    showSummary: boolean;
    showCounts: boolean;
    label: string;
    hint: string;
    error: string;
    filterLabel: string;
    filterPlaceholder: string;
    emptyText: string;
    noResultsText: string;
    maxHeight: string;
    disabled: boolean;
    readonly: boolean;
    required: boolean;
    invalid: boolean;
    size: "sm" | "md" | "lg";
    ariaLabel?: string;
}

const meta: Meta<CheckboxTreeStoryArgs> = {
    title: "Tree/Checkbox tree",
    parameters: {
        docs: {
            description: {
                component: `\`ds-checkbox-tree\` from \`@design-system/tree\` is a hierarchical checkbox tree with cascading leaf selection, indeterminate parents, filtering, expansion, selection counts, optional summary, and Angular forms support.

### When to use

- Use for selecting multiple leaves from a hierarchy, such as permissions, categories, or filters, with parent and indeterminate state.

### When not to use

- Use \`ds-tree-select\` for a compact dropdown hierarchy or single selection and \`ds-tree\` for reorderable or editable trees without leaf selection semantics.
- Use \`ds-chip-list\` for flat multi-select options.

### How to use

- Set \`nodes\`, two-way \`value\`, \`expandedIds\`, and \`query\`, plus \`showFilter\`, \`showSummary\`, \`showCounts\`, \`label\`, \`hint\`, \`error\`, \`emptyText\`, \`noResultsText\`, \`maxHeight\`, and form state inputs; listen to \`changed\`.
- It has no projection slots and implements \`ControlValueAccessor\`.
- Leave \`size\` unset to inherit the surrounding density, or set \`sm\`, \`md\`, or \`lg\` for a local override.

### Related

- libs/design-system/tree/docs/design-system-components-checkbox-tree.md`,
            },
        },
    },
    args: {
        nodes: NODES,
        value: [],
        expandedIds: ["electronics", "phones"],
        query: "",
        showFilter: true,
        showSummary: true,
        showCounts: true,
        label: "Categories",
        hint: "",
        error: "",
        filterLabel: "Filter",
        filterPlaceholder: "Search nodes",
        emptyText: "No categories",
        noResultsText: "No categories match your search",
        maxHeight: "30vh",
        disabled: false,
        readonly: false,
        required: false,
        invalid: false,
        ariaLabel: "",
    },
    argTypes: {
        size: {
            control: "select",
            options: ["inherit", "sm", "md", "lg"],
            mapping: { inherit: undefined },
        },
        nodes: { control: "object" },
        value: { control: "object" },
        expandedIds: { control: "object" },
    },
    render: (args) => ({
        props: { ...args },
        moduleMetadata: { imports: [DsCheckboxTree] },
        template: `
            <ds-checkbox-tree
                [nodes]="nodes"
                [(value)]="value"
                [(expandedIds)]="expandedIds"
                [(query)]="query"
                [showFilter]="showFilter"
                [showSummary]="showSummary"
                [showCounts]="showCounts"
                [label]="label || undefined"
                [hint]="hint || undefined"
                [error]="error || undefined"
                [filterLabel]="filterLabel"
                [filterPlaceholder]="filterPlaceholder"
                [emptyText]="emptyText"
                [noResultsText]="noResultsText"
                [maxHeight]="maxHeight || undefined"
                [disabled]="disabled"
                [readonly]="readonly"
                [required]="required"
                [invalid]="invalid"
                [size]="size"
                [ariaLabel]="ariaLabel || undefined"
            />
        `,
    }),
};

export default meta;
type Story = StoryObj<CheckboxTreeStoryArgs>;

export const Default: Story = {};

export const Expanded: Story = {
    args: {
        expandedIds: [
            "electronics",
            "phones",
            "android",
            "samsung",
            "google",
            "ios",
            "iphone",
            "laptops",
            "furniture",
            "chairs",
        ],
    },
};

export const WithSelection: Story = {
    args: {
        value: ["galaxy-s23", "pixel-8", "iphone-15", "macbook-air"],
        expandedIds: [
            "electronics",
            "phones",
            "android",
            "samsung",
            "google",
            "ios",
            "iphone",
            "laptops",
        ],
    },
};

export const Indeterminate: Story = {
    args: {
        value: ["galaxy-s23"],
        expandedIds: ["electronics", "phones", "android", "samsung"],
    },
};

export const Filtered: Story = {
    args: {
        query: "pixel",
        value: ["pixel-8"],
    },
};

export const NoResults: Story = {
    args: {
        query: "toaster",
    },
};

export const Small: Story = {
    args: {
        size: "sm",
        expandedIds: ["electronics", "phones"],
    },
};

export const Large: Story = {
    args: {
        size: "lg",
        expandedIds: ["electronics", "phones"],
        value: ["galaxy-s23"],
    },
};

export const Disabled: Story = {
    args: {
        disabled: true,
        value: ["galaxy-s23"],
        expandedIds: ["electronics", "phones", "android", "samsung"],
    },
};

export const Readonly: Story = {
    args: {
        readonly: true,
        value: ["galaxy-s23"],
        expandedIds: ["electronics", "phones", "android", "samsung"],
    },
};

export const WithError: Story = {
    args: {
        required: true,
        error: "Select at least one category.",
        expandedIds: ["electronics"],
    },
};

export const Empty: Story = {
    args: {
        nodes: [],
        value: [],
        expandedIds: [],
    },
};
