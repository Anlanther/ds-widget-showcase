import {
    argsToTemplate,
    moduleMetadata,
    type Meta,
    type StoryObj,
} from "@storybook/angular-vite";
import { DsSize } from "@design-system/tokens";
import { DsAutoGrid, type DsAutoGridAlign } from "./auto-grid";
import { DsAutoGridItem } from "./auto-grid-item";
import type { DsSpaceStep } from "../stack/stack";

interface AutoGridArgs {
    gap: DsSpaceStep;
    align: DsAutoGridAlign;
    size?: DsSize;
    minWidth: string;
    maxWidth?: string;
    stack: boolean;
}

const meta: Meta<AutoGridArgs> = {
    title: "Layout/Auto Grid",
    parameters: {
        docs: {
            description: {
                component: `\`ds-auto-grid\` and \`ds-auto-grid-item\` from \`@design-system/layout\` wrap items between per-item minimum and maximum widths using the shared container breakpoint.

### When to use

- Use when items need different minimum and maximum widths inside one wrapping row, such as filter tiles, compact metric groups, or mixed-size cards.
- Use to respond to the available container width rather than the viewport width.

### When not to use

- Use \`ds-grid-list\` for uniform column grids with optional tile spans.
- Use \`ds-inline\` or \`ds-stack\` for simple one-axis layouts without wrapping size constraints.

### How to use

- Place \`ds-auto-grid-item\` children directly inside \`ds-auto-grid\`, set each item's \`minWidth\` and optional \`maxWidth\` as CSS lengths or token expressions, and leave \`stack\` enabled to stack items full width below the shared \`sm\` container width.
- Leave \`size\` unset to inherit the surrounding density, or set \`sm\`, \`md\`, or \`lg\` for a local override.

### Related

- libs/design-system/layout/docs/design-system-components-layout.md
- libs/design-system/styles/docs/design-system-styles.md`,
            },
        },
    },
    component: DsAutoGrid,
    decorators: [
        moduleMetadata({
            imports: [DsAutoGrid, DsAutoGridItem],
        }),
    ],
    args: {
        gap: 3,
        align: "start",
        minWidth: "calc(var(--ds-size-base) * 12)",
        maxWidth: undefined,
        stack: true,
    },
    argTypes: {
        gap: { control: "select", options: [1, 2, 3, 4, 5, 6, 7, 8] },
        align: { control: "select", options: ["start", "center", "end", "stretch"] },
        size: {
            control: "select",
            options: ["inherit", "sm", "md", "lg"],
            mapping: { inherit: undefined },
        },
        minWidth: { control: "text" },
        maxWidth: { control: "text" },
        stack: { control: "boolean" },
    },
    render: ({ minWidth, maxWidth, stack, ...gridArgs }) => ({
        props: { ...gridArgs, minWidth, maxWidth, stack },
        template: `
            <ds-auto-grid ${argsToTemplate({ ...gridArgs, gap: gridArgs.gap, align: gridArgs.align, size: gridArgs.size })} ariaLabel="Auto grid example">
                @for (item of [1, 2, 3, 4]; track item) {
                    <ds-auto-grid-item
                        [minWidth]="minWidth"
                        [maxWidth]="maxWidth"
                        [stack]="stack"
                    >
                        <div style="padding: var(--ds-space-4); border: 1px solid var(--ds-color-border-strong); border-radius: var(--ds-radius-md); background: var(--ds-color-surface);">
                            Item {{ item }}
                        </div>
                    </ds-auto-grid-item>
                }
            </ds-auto-grid>
        `,
    }),
};

export default meta;
type Story = StoryObj<AutoGridArgs>;

export const Default: Story = {};

export const MixedSizing: Story = {
    render: ({ gap, align, size }) => ({
        props: {
            gap,
            align,
            size,
            items: [
                {
                    label: "Wide item",
                    min: "calc(var(--ds-size-base) * 16)",
                    max: "calc(var(--ds-size-base) * 24)",
                },
                {
                    label: "Narrow item",
                    min: "calc(var(--ds-size-base) * 9)",
                    max: "calc(var(--ds-size-base) * 14)",
                },
                {
                    label: "Flexible item",
                    min: "calc(var(--ds-size-base) * 12)",
                    max: undefined,
                },
            ],
        },
        template: `
            <ds-auto-grid
                [gap]="gap"
                [align]="align"
                [size]="size"
                ariaLabel="Mixed sizing auto grid"
            >
                @for (item of items; track item.label) {
                    <ds-auto-grid-item
                        [minWidth]="item.min"
                        [maxWidth]="item.max"
                    >
                        <div style="padding: var(--ds-space-4); border: 1px solid var(--ds-color-border-strong); border-radius: var(--ds-radius-md); background: var(--ds-color-surface);">
                            {{ item.label }}
                        </div>
                    </ds-auto-grid-item>
                }
            </ds-auto-grid>
        `,
    }),
};
