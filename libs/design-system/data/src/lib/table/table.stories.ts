import type { Meta, StoryObj } from "@storybook/angular-vite";
import { DsTableCell, DsTable } from "./table";

interface TableStoryArgs {
    caption: string;
    dense: boolean;
    striped: boolean;
    hoverable: boolean;
    stickyHeader: boolean;
    loading: boolean;
    size: "sm" | "md" | "lg";
}

const rows = [
    { name: "Ada Lovelace", role: "Engineer", status: "Active", commits: 128 },
    { name: "Grace Hopper", role: "Architect", status: "Active", commits: 96 },
    { name: "Linus Torvalds", role: "Maintainer", status: "Away", commits: 74 },
    { name: "Margaret Hamilton", role: "Lead", status: "Active", commits: 210 },
];

const columns = [
    { id: "name", header: "Name", sortable: true },
    { id: "role", header: "Role", sortable: true },
    {
        id: "status",
        header: "Status",
        sortable: false,
        width: "120px",
    },
    { id: "commits", header: "Commits", sortable: true, align: "end" as const },
];

const meta: Meta<TableStoryArgs> = {
    title: "Data/Table",
    parameters: {
        docs: {
            description: {
                component: `\`ds-table\` from \`@design-system/data\` is a standalone data table with sorting, loading, empty, and custom cell template support.

### When to use

- Use for flat tabular data with columns, optional sorting, and per-column cell templates.

### When not to use

- Use \`ds-tree-table\` for hierarchical rows, \`ds-grouped-table\` for grouped aggregates, and \`ds-definition-list\` for simple label and value facts.

### How to use

- Set \`columns\`, \`rows\`, \`sort\`, \`caption\`, \`ariaLabel\`, and visual flags \`dense\`, \`striped\`, \`hoverable\`, \`bordered\`, \`stickyHeader\`, \`loading\`, \`loadingText\`, and \`emptyText\`; project \`[dsTableCell]\` templates per column with the provided context.
- Leave \`size\` unset to inherit the surrounding density, or set \`sm\`, \`md\`, or \`lg\` for a local override.

### Related

- libs/design-system/data/docs/design-system-components-data.md`,
            },
        },
    },
    args: {
        caption: "Team members",
        dense: false,
        striped: true,
        hoverable: true,
        stickyHeader: false,
        loading: false,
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
            columns,
            rows,
            sort: { columnId: "name", direction: "asc" },
        },
        moduleMetadata: { imports: [DsTable, DsTableCell] },
        template: `
            <ds-table
                [columns]="columns"
                [rows]="rows"
                [(sort)]="sort"
                [caption]="caption"
                [dense]="dense"
                [striped]="striped"
                [hoverable]="hoverable"
                [stickyHeader]="stickyHeader"
                [loading]="loading"
                [size]="size"
            >
                <ng-template dsTableCell="status" let-value>
                    <span
                        [style.color]="
                            value === 'Active'
                                ? 'var(--ds-color-success)'
                                : 'var(--ds-color-warning)'
                        "
                    >
                        {{ value }}
                    </span>
                </ng-template>
            </ds-table>
        `,
    }),
};

export default meta;
type Story = StoryObj<TableStoryArgs>;

export const Default: Story = {};

export const Loading: Story = {
    args: { loading: true },
};

export const Empty: Story = {
    render: (args) => ({
        props: { ...args, columns, rows: [] },
        moduleMetadata: { imports: [DsTable] },
        template: `
            <ds-table
                [columns]="columns"
                [rows]="rows"
                [caption]="caption"
                [dense]="dense"
                [size]="size"
            />
        `,
    }),
};
