import type { Meta, StoryObj } from "@storybook/angular-vite";
import type { ColDef } from "ag-grid-community";
import { fn } from "storybook/test";
import type { GridActionContext } from "./action-cell";
import { WkActionCellRenderer } from "./action-cell";
import { GridStoryHarness } from "../../../storybook/harnesses/grid-story-harness";
import type { GridStoryRow } from "../../../storybook/harnesses/grid-story-harness";

interface ActionCellStoryArgs {
    columnDefs: ColDef<GridStoryRow>[];
    rowData: GridStoryRow[];
    height: string;
}

const cellAction = fn().mockName("wk-action-cell.onCellAction");

const gridContext: GridActionContext<GridStoryRow> = {
    onCellAction: cellAction,
    getRowId: (data) => String(data["id"] ?? ""),
};

const columnDefs: ColDef<GridStoryRow>[] = [
    {
        field: "reference",
        headerName: "Reference",
        flex: 1,
    },
    {
        field: "actions",
        headerName: "Actions",
        flex: 1,
        sortable: false,
        editable: false,
        cellRenderer: WkActionCellRenderer,
        cellRendererParams: {
            action: { id: "broadcast", label: "Broadcast" },
        },
    },
];

const rowData: GridStoryRow[] = [
    { id: "row-1", reference: "ORD-1001", actions: null },
    { id: "row-2", reference: "ORD-1002", actions: null },
];

const meta: Meta<ActionCellStoryArgs> = {
    title: "Widget Kit/Grid/Action Cell",
    component: GridStoryHarness,
    parameters: {
        docs: {
            description: {
                component: `\`WkActionCellRenderer\` from \`@widget-kit/grid\` renders a real button for action columns and reports clicks through the AG Grid context.

### When to use

- Use for row or cell actions that invoke a widget handler without also selecting or editing the cell.
- Use when the action label comes from a \`GridColumnSpec\` action definition.

### When not to use

- Do not use for navigation links that should navigate through routing instead of actions.
- Use \`ds-button\` directly for actions outside a grid cell.

### How to use

- Configure an action in the column spec or set \`cellRenderer\`, \`cellRendererParams.action\`, and a \`GridActionContext\` with \`onCellAction\`.
- The button stops mouse propagation so the cell is not selected or edited when clicked.

### Related

- libs/widget-kit/grid/docs/grid-cells.md
- libs/widget-kit/grid/docs/grid-columns.md`,
            },
        },
    },
    args: {
        columnDefs,
        rowData,
        height: "220px",
    },
    render: (args) => ({
        props: {
            ...args,
            context: gridContext,
        },
        moduleMetadata: { imports: [GridStoryHarness] },
        template: `
            <sb-grid-story-harness
                [columnDefs]="columnDefs"
                [rowData]="rowData"
                [height]="height"
                [context]="context"
            />
        `,
    }),
};

export default meta;
type Story = StoryObj<ActionCellStoryArgs>;

export const Default: Story = {};

export const CustomLabel: Story = {
    args: {
        columnDefs: [
            {
                field: "reference",
                headerName: "Reference",
                flex: 1,
            },
            {
                field: "actions",
                headerName: "Actions",
                flex: 1,
                sortable: false,
                editable: false,
                cellRenderer: WkActionCellRenderer,
                cellRendererParams: {
                    action: { id: "open", label: "Open order" },
                },
            },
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
