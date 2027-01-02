import type { Meta, StoryObj } from "@storybook/angular-vite";
import type { ColDef } from "ag-grid-community";
import type {
    WkIdentityCellRendererParams,
    WkSparklineCellRendererParams,
} from "./data-cells";
import {
    WkIdentityCellRenderer,
    WkRatingCellRenderer,
    WkSparklineCellRenderer,
} from "./data-cells";
import { GridStoryHarness } from "../../../storybook/harnesses/grid-story-harness";
import type { GridStoryRow } from "../../../storybook/harnesses/grid-story-harness";

interface DataCellsStoryArgs {
    columnDefs: ColDef<GridStoryRow>[];
    rowData: GridStoryRow[];
    height: string;
}

const trendValues = [12, 18, 15, 22, 19, 26, 24, 30];

const columnDefs: ColDef<GridStoryRow>[] = [
    {
        field: "owner",
        headerName: "Owner",
        flex: 1.5,
        cellRenderer: WkIdentityCellRenderer,
        cellRendererParams: {
            primary: (params: { value: unknown }) => String(params.value ?? ""),
            secondary: () => "Operations",
            tone: "primary",
        } satisfies WkIdentityCellRendererParams<GridStoryRow>,
    },
    {
        field: "trend",
        headerName: "Trend",
        flex: 1,
        cellRenderer: WkSparklineCellRenderer,
        cellRendererParams: {
            kind: "area",
            values: () => trendValues,
        } satisfies WkSparklineCellRendererParams<GridStoryRow>,
    },
    {
        field: "rating",
        headerName: "Rating",
        flex: 1,
        cellRenderer: WkRatingCellRenderer,
    },
];

const rowData: GridStoryRow[] = [
    { id: "row-1", owner: "Ada Lovelace", trend: trendValues, rating: 4 },
    { id: "row-2", owner: "Grace Hopper", trend: trendValues, rating: 5 },
];

const meta: Meta<DataCellsStoryArgs> = {
    title: "Widget Kit/Grid/Data Cells",
    component: GridStoryHarness,
    parameters: {
        docs: {
            description: {
                component: `Data cell renderers from \`@widget-kit/grid\`: \`WkIdentityCellRenderer\` renders an avatar with primary and secondary text, \`WkSparklineCellRenderer\` renders an SVG area or bar sparkline, and \`WkRatingCellRenderer\` renders a star rating.

### When to use

- Use \`WkIdentityCellRenderer\` for people, accounts, or entities with a primary and optional secondary label.
- Use \`WkSparklineCellRenderer\` for compact numeric trends inside a cell without a full chart.
- Use \`WkRatingCellRenderer\` for small integer star ratings.

### When not to use

- Do not use \`WkSparklineCellRenderer\` for interactive or axis-based charts; use \`@widget-kit/chart\` for those.
- Do not use \`WkRatingCellRenderer\` for editable ratings; use a form control in an editor instead.

### How to use

- Set \`cellRenderer\` and \`cellRendererParams\` on the column definition, providing \`primary\`, \`secondary\`, \`avatarName\`, \`icon\`, or \`tone\` for identity cells and \`kind\` or \`values\` for sparklines.
- The rating renderer reads the numeric cell value and accepts an optional \`max\` in \`cellRendererParams\`.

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
        },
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
type Story = StoryObj<DataCellsStoryArgs>;

export const Default: Story = {};

export const BarSparkline: Story = {
    args: {
        columnDefs: columnDefs.map((column) =>
            column.field === "trend"
                ? {
                      ...column,
                      cellRendererParams: {
                          kind: "bar",
                          values: () => trendValues,
                      } satisfies WkSparklineCellRendererParams<GridStoryRow>,
                  }
                : column,
        ),
    },
};

export const MobileViewport: Story = {
    parameters: {
        viewport: {
            defaultViewport: "mobilePortrait",
        },
    },
};
