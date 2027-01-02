import type { Meta, StoryObj } from "@storybook/angular-vite";
import type { ColDef } from "ag-grid-community";
import { GridStoryHarness } from "../../../storybook/harnesses/grid-story-harness";
import type { GridStoryRow } from "../../../storybook/harnesses/grid-story-harness";

interface GridOverlaysStoryArgs {
    columnDefs: ColDef<GridStoryRow>[];
    rowData: GridStoryRow[];
    loading: boolean;
    quickFilterText: string | undefined;
    height: string;
}

const columnDefs: ColDef<GridStoryRow>[] = [
    { field: "reference", headerName: "Reference", flex: 1 },
    { field: "status", headerName: "Status", flex: 1 },
];

const rowData: GridStoryRow[] = [
    { id: "row-1", reference: "ORD-1001", status: "Open" },
    { id: "row-2", reference: "ORD-1002", status: "Filled" },
];

const meta: Meta<GridOverlaysStoryArgs> = {
    title: "Widget Kit/Grid/Overlays",
    component: GridStoryHarness,
    parameters: {
        docs: {
            description: {
                component: `\`WkGridLoadingOverlay\`, \`WkGridNoRowsOverlay\`, and \`WkGridNoMatchingRowsOverlay\` from \`@widget-kit/grid\` render loading and empty grid states with design-system primitives.

### When to use

- Use \`WkGridLoadingOverlay\` while a grid is loading rows.
- Use \`WkGridNoRowsOverlay\` when the grid has no data to display and \`WkGridNoMatchingRowsOverlay\` when filters remove every row.

### When not to use

- Do not render these components outside an AG Grid overlay slot.
- Use \`ds-empty-state\` directly for empty states outside grids.

### How to use

- Wire the components through AG Grid's \`overlayComponentSelector\`, binding loading state to \`[loading]\` and filtering state through the active filter or quick filter.
- Register the AG Grid modules used by the grid and the Quick Filter module when testing no-matching-rows behavior.

### Related

- libs/widget-kit/grid/docs/grid-cells.md
- libs/widget-kit/grid/docs/grid-data.md`,
            },
        },
    },
    args: {
        columnDefs,
        rowData,
        loading: false,
        quickFilterText: undefined,
        height: "240px",
    },
    render: (args) => ({
        props: args,
        moduleMetadata: { imports: [GridStoryHarness] },
        template: `
            <sb-grid-story-harness
                [columnDefs]="columnDefs"
                [rowData]="rowData"
                [loading]="loading"
                [quickFilterText]="quickFilterText"
                [height]="height"
            />
        `,
    }),
};

export default meta;
type Story = StoryObj<GridOverlaysStoryArgs>;

export const Default: Story = {};

export const LoadingOverlay: Story = {
    args: {
        rowData: [],
        loading: true,
    },
};

export const NoRowsOverlay: Story = {
    args: {
        rowData: [],
        loading: false,
    },
};

export const NoMatchingRowsOverlay: Story = {
    args: {
        rowData,
        loading: false,
        quickFilterText: "no-matching-record",
    },
};

export const MobileViewport: Story = {
    parameters: {
        viewport: {
            defaultViewport: "mobilePortrait",
        },
    },
};
