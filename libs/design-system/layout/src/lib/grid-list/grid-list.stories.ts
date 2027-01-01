import type { Meta, StoryObj } from "@storybook/angular-vite";
import { DsGridList } from "./grid-list";
import { DsGridTile } from "./grid-tile";

const meta: Meta<DsGridList> = {
    title: "Layout/Grid List",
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
