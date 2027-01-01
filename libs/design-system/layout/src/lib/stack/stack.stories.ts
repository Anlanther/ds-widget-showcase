import type { Meta, StoryObj } from "@storybook/angular-vite";
import { DsStack } from "./stack";

const meta: Meta<DsStack> = {
    title: "Layout/Stack",
    parameters: {
        docs: {
            description: {
                component: `\`ds-stack\` from \`@design-system/layout\` is a vertical flex layout with token spacing and alignment.

### When to use

- Use to stack form fields, text blocks, or card content vertically with consistent gaps.

### When not to use

- Use \`ds-inline\` for horizontal groups, \`ds-grid-list\` for responsive tile grids, and \`ds-toolbar\` for horizontal action bars.

### How to use

- Set \`gap\`, \`align\`, and \`size\`; project content through the default slot.
- Leave \`size\` unset to inherit the surrounding density, or set \`sm\`, \`md\`, or \`lg\` for a local override.

### Related

- libs/design-system/layout/docs/design-system-components-layout.md`,
            },
        },
    },
    component: DsStack,
    args: {
        gap: 3,
        align: "stretch",
    },
    argTypes: {
        gap: { control: "select", options: [1, 2, 3, 4, 5, 6, 7, 8] },
        align: { control: "select", options: ["stretch", "start", "center", "end"] },
        size: {
            control: "select",
            options: ["inherit", "sm", "md", "lg"],
            mapping: { inherit: undefined },
        },
    },
    render: (args) => ({
        props: args,
        moduleMetadata: { imports: [DsStack] },
        template: `
            <ds-stack [gap]="gap" [align]="align" [size]="size">
                <div style="padding: var(--ds-space-3); border: 1px solid var(--ds-color-border); border-radius: var(--ds-radius-md); background: var(--ds-color-surface);">
                    First item
                </div>
                <div style="padding: var(--ds-space-3); border: 1px solid var(--ds-color-border); border-radius: var(--ds-radius-md); background: var(--ds-color-surface);">
                    Second item
                </div>
                <div style="padding: var(--ds-space-3); border: 1px solid var(--ds-color-border); border-radius: var(--ds-radius-md); background: var(--ds-color-surface);">
                    Third item
                </div>
            </ds-stack>
        `,
    }),
};

export default meta;
type Story = StoryObj<DsStack>;

export const Default: Story = {};
