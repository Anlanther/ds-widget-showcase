import type { Meta, StoryObj } from "@storybook/angular-vite";
import type { ColDef } from "ag-grid-community";
import type { GridColumnOption } from "../columns/grid-column.model";
import { GridStoryHarness } from "../../../storybook/harnesses/grid-story-harness";
import type { GridStoryRow } from "../../../storybook/harnesses/grid-story-harness";
import { WkBooleanCellRenderer, WkStatusCellRenderer } from "./status-cell";

interface StatusCellStoryArgs {
    columnDefs: ColDef<GridStoryRow>[];
    rowData: GridStoryRow[];
    height: string;
}

const statusOptions: readonly GridColumnOption[] = [
    { value: "open", label: "Open", tone: "info" },
    { value: "filled", label: "Filled", tone: "success" },
    { value: "rejected", label: "Rejected", tone: "danger" },
];

const columnDefs: ColDef<GridStoryRow>[] = [
    {
        field: "status",
        headerName: "Status",
        flex: 1,
        cellRenderer: WkStatusCellRenderer,
        cellRendererParams: { options: statusOptions },
    },
    {
        field: "active",
        headerName: "Active",
        flex: 1,
        cellRenderer: WkBooleanCellRenderer,
    },
];

const rowData: GridStoryRow[] = [
    { id: "row-1", status: "open", active: true },
    { id: "row-2", status: "filled", active: false },
    { id: "row-3", status: "rejected", active: "true" },
    { id: "row-4", status: "unknown-status", active: null },
    { id: "row-5", status: null, active: "" },
];

const meta: Meta<StatusCellStoryArgs> = {
    title: "Widget Kit/Grid/Status Cell",
    component: GridStoryHarness,
    parameters: {
        docs: {
            description: {
                component: `\`WkStatusCellRenderer\` and \`WkBooleanCellRenderer\` from \`@widget-kit/grid\` render status badges and boolean labels inside widget grids.

### When to use

- Use \`WkStatusCellRenderer\` for status columns that map values to labels and design-system badge tones through \`GridColumnOption\`.
- Use \`WkBooleanCellRenderer\` for boolean columns that should render Yes and No badges.

### When not to use

- Do not use these renderers for editable free-text or numeric cells.
- Use \`ds-badge\` directly for badges outside a grid cell.

### How to use

- Register the renderers through the built-in \`ds-status\` and \`ds-boolean\` column rules, or set \`cellRenderer\` and \`cellRendererParams\` directly.
- Pass status options from the column spec and let unknown values fall back to plain text.

### Related

- libs/widget-kit/grid/docs/grid-cells.md
- libs/widget-kit/grid/docs/grid-columns.md`,
            },
        },
    },
    args: {
        columnDefs,
        rowData,
        height: "260px",
    },
    render: (args) => ({
        props: args,
        moduleMetadata: { imports: [GridStoryHarness] },
        template: `
            <sb-grid-story-harness
                [columnDefs]="columnDefs"
                [rowData]="rowData"
                [height]="height"
            />
        `,
    }),
};

export default meta;
type Story = StoryObj<StatusCellStoryArgs>;

export const Default: Story = {};

export const UnknownAndEmptyValues: Story = {
    args: {
        rowData: [
            { id: "row-unknown", status: "unknown-status", active: null },
            { id: "row-empty", status: "", active: "" },
        ],
    },
};

export const MobileViewport: Story = {
    parameters: {
        viewport: {
            defaultViewport: "mobilePortrait",
        },
    },
};
