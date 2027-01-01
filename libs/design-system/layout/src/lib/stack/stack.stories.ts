import type { Meta, StoryObj } from "@storybook/angular-vite";
import { DsStack } from "./stack";

const meta: Meta<DsStack> = {
    title: "Layout/Stack",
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
