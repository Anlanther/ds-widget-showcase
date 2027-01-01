import type { Meta, StoryObj } from "@storybook/angular-vite";
import { DsGridList } from "./grid-list";
import { DsGridTile } from "./grid-tile";

const meta: Meta<DsGridList> = {
    title: "Layout/Grid List",
    parameters: {
        docs: {
            description: {
                component: `\`ds-grid-list\` from \`@design-system/layout\` renders a responsive CSS grid with token gutters and projected \`ds-grid-tile\` items.

### When to use

- Use for responsive card or tile layouts that need consistent columns, gutters, and optional tile spans.

### When not to use

- Use \`ds-stack\` or \`ds-inline\` for simple one-axis layouts, and \`ds-table\` or \`ds-tree-table\` for scrollable tabular data.

### How to use

- Set \`cols\` (number or \`auto\`), \`gutter\`, \`rowHeight\`, \`minColWidth\`, and \`ariaLabel\`, and project \`ds-grid-tile\` items with \`colspan\`/\`rowspan\`.
- Leave \`size\` unset to inherit the surrounding density, or set \`sm\`, \`md\`, or \`lg\` for a local override.

### Related

- libs/design-system/layout/docs/design-system-components-layout.md`,
            },
        },
    },
    component: DsGridList,
    args: {
        cols: 3,
        gutter: "md",
        rowHeight: "auto",
    },
    argTypes: {
        gutter: { control: "select", options: ["none", "sm", "md", "lg"] },
        size: {
            control: "select",
            options: ["inherit", "sm", "md", "lg"],
            mapping: { inherit: undefined },
        },
        cols: { control: "object" },
        rowHeight: { control: "text" },
    },
    render: (args) => ({
        props: args,
        moduleMetadata: { imports: [DsGridList, DsGridTile] },
        template: `
            <ds-grid-list
                [cols]="cols"
                [gutter]="gutter"
                [rowHeight]="rowHeight"
                [size]="size"
            >
                <ds-grid-tile [colspan]="2">
                    <div style="padding: var(--ds-space-4); border: 1px solid var(--ds-color-border); border-radius: var(--ds-radius-md); background: var(--ds-color-surface);">
                        Featured tile spanning two columns
                    </div>
                </ds-grid-tile>
                <ds-grid-tile>
                    <div style="padding: var(--ds-space-4); border: 1px solid var(--ds-color-border); border-radius: var(--ds-radius-md); background: var(--ds-color-surface);">
                        Tile two
                    </div>
                </ds-grid-tile>
                <ds-grid-tile>
                    <div style="padding: var(--ds-space-4); border: 1px solid var(--ds-color-border); border-radius: var(--ds-radius-md); background: var(--ds-color-surface);">
                        Tile three
                    </div>
                </ds-grid-tile>
                <ds-grid-tile>
                    <div style="padding: var(--ds-space-4); border: 1px solid var(--ds-color-border); border-radius: var(--ds-radius-md); background: var(--ds-color-surface);">
                        Tile four
                    </div>
                </ds-grid-tile>
            </ds-grid-list>
        `,
    }),
};

export default meta;
type Story = StoryObj<DsGridList>;

export const Default: Story = {};
