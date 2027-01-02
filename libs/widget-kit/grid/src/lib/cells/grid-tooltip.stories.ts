import type { Meta, StoryObj } from "@storybook/angular-vite";
import type { ColDef } from "ag-grid-community";
import { GridStoryHarness } from "../../../storybook/harnesses/grid-story-harness";
import type { GridStoryRow } from "../../../storybook/harnesses/grid-story-harness";
import { GridTooltipErrorHarness } from "../../../storybook/harnesses/grid-tooltip-error-harness";
import type { GridTooltipStoryLocation } from "../../../storybook/harnesses/grid-tooltip-error-harness";

interface GridTooltipStoryArgs {
    columnDefs: ColDef<GridStoryRow>[];
    rowData: GridStoryRow[];
    height: string;
    tooltipShowDelay: number;
}

interface GridTooltipErrorStoryArgs {
    value: unknown;
    formattedValue: string | null;
    location: GridTooltipStoryLocation;
}

const columnDefs: ColDef<GridStoryRow>[] = [
    {
        field: "reference",
        headerName: "Reference",
        flex: 1,
        tooltip: true,
    },
    {
        field: "description",
        headerName: "Description",
        flex: 2,
        tooltip: "Plain tooltip text for the description column.",
    },
];

const rowData: GridStoryRow[] = [
    {
        id: "row-1",
        reference: "ORD-1001",
        description: "Workspace order with a plain string tooltip.",
    },
    {
        id: "row-2",
        reference: "ORD-1002",
        description: "Another order row for grid tooltip display.",
    },
];

const meta: Meta<GridTooltipStoryArgs> = {
    title: "Widget Kit/Grid/Tooltip",
    component: GridStoryHarness,
    parameters: {
        docs: {
            description: {
                component: `\`WkGridTooltip\` from \`@widget-kit/grid\` renders plain text and structured tooltip content with widget-kit tokens and design-system surfaces.

### When to use

- Use as the AG Grid \`tooltipComponent\` when cells need rich tooltip content with a title, badge, description, details, and footnote.
- Use when validation or formula tooltips should use the danger surface tone through \`params.location\`.

### When not to use

- Do not use for interactive overlay panels; use a design-system popover or hover card instead.
- Do not put HTML inside tooltip values; pass plain data through \`GridTooltipContent\`.

### How to use

- Set \`tooltipComponent: WkGridTooltip\` on \`defaultColDef\` or a column, register \`TooltipModule\`, and configure \`tooltip\` on column specs.
- Return a \`GridTooltipContent\` object from \`tooltip\` for structured content or a string for plain text.

### Related

- libs/widget-kit/grid/docs/grid-cells.md
- libs/design-system/overlays/docs/design-system-components-overlays-tooltip-hover-card.md`,
            },
        },
    },
    args: {
        columnDefs,
        rowData,
        height: "220px",
        tooltipShowDelay: 0,
    },
    render: (args) => ({
        props: args,
        moduleMetadata: { imports: [GridStoryHarness] },
        template: `
            <sb-grid-story-harness
                [columnDefs]="columnDefs"
                [rowData]="rowData"
                [height]="height"
                [tooltipShowDelay]="tooltipShowDelay"
            />
        `,
    }),
};

export default meta;
type Story = StoryObj<GridTooltipStoryArgs>;

export const Default: Story = {};

export const StructuredContent: Story = {
    args: {
        columnDefs: [
            {
                field: "reference",
                headerName: "Reference",
                flex: 1,
                tooltip: () => ({
                    title: "ORD-1001",
                    badge: { label: "Open", tone: "info" },
                    description:
                        "Order details shown inside a structured grid tooltip.",
                    details: [
                        { label: "Symbol", value: "ACME" },
                        { label: "Side", value: "Buy", tone: "success" },
                    ],
                    footnote: "Structured tooltip content stays plain data.",
                }),
            },
            {
                field: "description",
                headerName: "Description",
                flex: 2,
            },
        ],
    },
};

export const LongContent: Story = {
    args: {
        columnDefs: [
            {
                field: "reference",
                headerName: "Reference",
                flex: 1,
                tooltip: () => ({
                    title: "A long structured tooltip title that wraps inside the viewport-capped tooltip surface",
                    description:
                        "Long tooltip descriptions remain readable and wrap inside the viewport-capped tooltip width without horizontal overflow.",
                    footnote:
                        "Verify edge positions when adding taller or wider content.",
                }),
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

export const CellEditorError: StoryObj<GridTooltipErrorStoryArgs> = {
    name: "Cell editor error location",
    args: {
        value: "Invalid editor value",
        formattedValue: "Invalid editor value",
        location: "cellEditor",
    } satisfies GridTooltipErrorStoryArgs,
    render: (args: GridTooltipErrorStoryArgs) => ({
        props: args,
        moduleMetadata: { imports: [GridTooltipErrorHarness] },
        template: `
            <sb-grid-tooltip-error-harness
                [value]="value"
                [formattedValue]="formattedValue"
                [location]="location"
            />
        `,
    }),
};

export const CellFormulaError: StoryObj<GridTooltipErrorStoryArgs> = {
    name: "Cell formula error location",
    args: {
        value: null,
        formattedValue: "Formula could not be evaluated",
        location: "cellFormula",
    } satisfies GridTooltipErrorStoryArgs,
    render: (args: GridTooltipErrorStoryArgs) => ({
        props: args,
        moduleMetadata: { imports: [GridTooltipErrorHarness] },
        template: `
            <sb-grid-tooltip-error-harness
                [value]="value"
                [formattedValue]="formattedValue"
                [location]="location"
            />
        `,
    }),
};
