import type { Meta, StoryObj } from "@storybook/angular-vite";
import { DsTreeTable } from "./tree-table";
import type { DsTreeTableColumn, DsTreeTableNode } from "./tree-table.types";

const CURRENCY = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
});

const NODES: readonly DsTreeTableNode[] = [
    {
        id: "acme",
        data: { name: "Acme Holdings", type: "Organization", owner: "Board", status: "Active", budget: 0, headcount: 0 },
        children: [
            {
                id: "product",
                data: { name: "Product & Technology", type: "Program", owner: "Maya Chen", status: "Active", budget: 0, headcount: 0 },
                children: [
                    { id: "web", data: { name: "Web Experience", type: "Project", owner: "Liam Patel", status: "Active", budget: 420000, headcount: 8 } },
                    { id: "design", data: { name: "Design System", type: "Project", owner: "Sofia Alvarez", status: "Active", budget: 280000, headcount: 5 } },
                    { id: "mobile", data: { name: "Mobile App", type: "Project", owner: "Noah Kim", status: "At risk", budget: 510000, headcount: 10 } },
                ],
            },
            { id: "payments", data: { name: "Payments", type: "Program", owner: "Priya Nair", status: "Active", budget: 605000, headcount: 12 } },
        ],
    },
    {
        id: "ops",
        data: { name: "Customer Operations", type: "Organization", owner: "Ava Thompson", status: "Active", budget: 280000, headcount: 18 },
        children: [
            { id: "support", data: { name: "Support", type: "Team", owner: "Grace Miller", status: "Active", budget: 160000, headcount: 12 } },
            { id: "onboarding", data: { name: "Onboarding", type: "Team", owner: "Daniel Park", status: "Active", budget: 120000, headcount: 6 } },
        ],
    },
];

const COLUMNS: readonly DsTreeTableColumn[] = [
    { id: "name", header: "Name", sortable: true },
    { id: "type", header: "Type" },
    { id: "owner", header: "Owner" },
    { id: "status", header: "Status" },
    { id: "budget", header: "Budget", align: "end", format: (value) => CURRENCY.format(Number(value ?? 0)), rollup: (values) => values.reduce((sum, value) => sum + Number(value ?? 0), 0) },
    { id: "headcount", header: "Headcount", align: "end", format: (value) => String(value ?? 0), rollup: (values) => values.reduce((sum, value) => sum + Number(value ?? 0), 0) },
];

interface TreeTableStoryArgs {
    expandedIds: string[];
    selectedId: string | null;
    readonly: boolean;
    dense: boolean;
    striped: boolean;
    maxHeight: string;
    size: "sm" | "md" | "lg";
}

const meta: Meta<TreeTableStoryArgs> = {
    title: "Data/Tree table",
    parameters: {
        docs: {
            description: {
                component: `\`ds-tree-table\` from \`@design-system/data\` renders a hierarchical data table with expandable rows, sortable headers, selection, rollup values, and cell templates on the shared hierarchy core.

### When to use

- Use for a collapsible hierarchy that is primarily read as a table with columns, sorting, and aggregate or rollup values.

### When not to use

- Use \`ds-tree\` for reorderable or editable trees, \`ds-table\` for flat tables, and \`ds-grouped-table\` for flat rows grouped by fields.

### How to use

- Set \`nodes\`, \`columns\`, two-way \`expandedIds\`, \`selectedId\`, and \`sort\`, plus \`readonly\`, table visual flags, \`stickyHeader\`, \`maxHeight\`, and \`loading\`/\`emptyText\`; use \`DsTableCell\` templates for custom cells and \`expandAll()\`/\`collapseAll()\` for programmatic expansion.
- Leave \`size\` unset to inherit the surrounding density, or set \`sm\`, \`md\`, or \`lg\` for a local override.

### Related

- libs/design-system/data/docs/design-system-components-data.md
- libs/design-system/tree/docs/design-system-components-tree.md`,
            },
        },
    },
    args: {
        expandedIds: ["acme", "product", "ops"],
        selectedId: null,
        readonly: false,
        dense: false,
        striped: false,
        maxHeight: "420px",
    },
    argTypes: {
        size: {
            control: "select",
            options: ["inherit", "sm", "md", "lg"],
            mapping: { inherit: undefined },
        },
    },
    render: (args) => ({
        props: { ...args, nodes: NODES, columns: COLUMNS },
        moduleMetadata: { imports: [DsTreeTable] },
        template: `
            <ds-tree-table
                [nodes]="nodes"
                [columns]="columns"
                [(expandedIds)]="expandedIds"
                [(selectedId)]="selectedId"
                [readonly]="readonly"
                [dense]="dense"
                [striped]="striped"
                [maxHeight]="maxHeight"
                [size]="size"
                ariaLabel="Portfolio structure"
            />
        `,
    }),
};

export default meta;
type Story = StoryObj<TreeTableStoryArgs>;

export const Default: Story = {};

export const Collapsed: Story = {
    args: { expandedIds: [] },
};

export const Readonly: Story = {
    args: { readonly: true },
};

export const Invariant: Story = {
    args: { dense: true, striped: true, expandedIds: ["acme", "product", "ops", "support"] },
};

export const Compact: Story = {
    args: { size: "sm" },
};
