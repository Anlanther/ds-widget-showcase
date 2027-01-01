import type { Meta, StoryObj } from "@storybook/angular-vite";
import { DsGroupedTable } from "./grouped-table";
import type {
    DsGroupedTableColumn,
    DsGroupedTableGroupField,
    DsGroupedTableRow,
} from "./grouped-table.types";

const CURRENCY = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
});

const ROWS: readonly DsGroupedTableRow[] = [
    { name: "Checkout API", region: "North America", department: "Engineering", status: "Active", owner: "Maya Chen", revenue: 184000, tasks: 14 },
    { name: "Billing portal", region: "North America", department: "Engineering", status: "Active", owner: "Liam Patel", revenue: 142000, tasks: 9 },
    { name: "Field sales CRM", region: "North America", department: "Sales", status: "On hold", owner: "Ava Thompson", revenue: 96000, tasks: 6 },
    { name: "Support desk", region: "North America", department: "Support", status: "Active", owner: "Grace Miller", revenue: 88000, tasks: 12 },
    { name: "EU payments", region: "Europe", department: "Engineering", status: "Active", owner: "Elena Rossi", revenue: 168000, tasks: 11 },
    { name: "UK enterprise", region: "Europe", department: "Sales", status: "Active", owner: "Marcus Lee", revenue: 132000, tasks: 7 },
    { name: "APAC launch", region: "Asia Pacific", department: "Sales", status: "Planning", owner: "Hana Sato", revenue: 116000, tasks: 9 },
    { name: "APAC support", region: "Asia Pacific", department: "Support", status: "Active", owner: "Priya Nair", revenue: 47000, tasks: 5 },
];

const COLUMNS: readonly DsGroupedTableColumn[] = [
    { id: "name", header: "Project", sortable: true },
    { id: "department", header: "Department" },
    { id: "status", header: "Status" },
    { id: "owner", header: "Owner" },
    { id: "revenue", header: "Revenue", align: "end", cell: (row) => CURRENCY.format(Number(row["revenue"] ?? 0)), aggregate: true, aggregateFn: (rows) => rows.reduce((sum, row) => sum + Number(row["revenue"] ?? 0), 0), aggregateFormat: (value) => CURRENCY.format(Number(value ?? 0)) },
    { id: "tasks", header: "Tasks", align: "end", aggregate: true, aggregateFn: (rows) => rows.reduce((sum, row) => sum + Number(row["tasks"] ?? 0), 0) },
];

const GROUP_BY: readonly DsGroupedTableGroupField[] = [
    { field: "region", label: "Region" },
    { field: "department", label: "Department" },
];

const ALL_GROUPS = [
    "region=North%20America",
    "region=North%20America/department=Engineering",
    "region=North%20America/department=Sales",
    "region=North%20America/department=Support",
    "region=Europe",
    "region=Europe/department=Engineering",
    "region=Europe/department=Sales",
    "region=Asia%20Pacific",
    "region=Asia%20Pacific/department=Sales",
    "region=Asia%20Pacific/department=Support",
];

interface GroupedTableStoryArgs {
    expandedGroupKeys: string[];
    selectedRowId: string | null;
    readonly: boolean;
    dense: boolean;
    striped: boolean;
    maxHeight: string;
    size: "sm" | "md" | "lg";
}

const meta: Meta<GroupedTableStoryArgs> = {
    title: "Data/Grouped table",
    parameters: {
        docs: {
            description: {
                component: `\`ds-grouped-table\` from \`@design-system/data\` groups flat rows by ordered group fields and renders group rows with counts, aggregates, sorting, and selection.

### When to use

- Use when flat rows should be summarized by one or more grouping fields with optional aggregate columns.

### When not to use

- Use \`ds-tree-table\` for parent-child hierarchy, \`ds-table\` for flat ungrouped data, and \`ds-tree\` for editable hierarchy.

### How to use

- Set \`rows\`, \`columns\`, \`groupBy\`, two-way \`expandedGroupKeys\`, \`selectedRowId\`, and \`sort\`, plus \`readonly\`, table visual flags, \`stickyHeader\`, and \`maxHeight\`; column functions control cells and aggregates, and \`expandAll()\`/\`collapseAll()\` update expansion.
- Leave \`size\` unset to inherit the surrounding density, or set \`sm\`, \`md\`, or \`lg\` for a local override.

### Related

- libs/design-system/data/docs/design-system-components-data.md`,
            },
        },
    },
    args: {
        expandedGroupKeys: ALL_GROUPS,
        selectedRowId: null,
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
        props: {
            ...args,
            rows: ROWS,
            columns: COLUMNS,
            groupBy: GROUP_BY,
        },
        moduleMetadata: { imports: [DsGroupedTable] },
        template: `
            <ds-grouped-table
                [rows]="rows"
                [columns]="columns"
                [groupBy]="groupBy"
                [(expandedGroupKeys)]="expandedGroupKeys"
                [(selectedRowId)]="selectedRowId"
                [readonly]="readonly"
                [dense]="dense"
                [striped]="striped"
                [maxHeight]="maxHeight"
                [size]="size"
                ariaLabel="Project portfolio"
            />
        `,
    }),
};

export default meta;
type Story = StoryObj<GroupedTableStoryArgs>;

export const Default: Story = {};

export const Collapsed: Story = {
    args: { expandedGroupKeys: [] },
};

export const Readonly: Story = {
    args: { readonly: true },
};

export const Compact: Story = {
    args: { size: "sm" },
};
