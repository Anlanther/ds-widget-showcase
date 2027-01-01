import type { Meta, StoryObj } from "@storybook/angular-vite";
import { DsInline } from "./inline";

const meta: Meta<DsInline> = {
    title: "Layout/Inline",
    component: DsInline,
    args: {
        gap: 2,
        align: "center",
        justify: "start",
        wrap: false,
    },
    argTypes: {
        gap: { control: "select", options: [1, 2, 3, 4, 5, 6, 7, 8] },
        align: {
            control: "select",
            options: ["start", "center", "end", "baseline", "stretch"],
        },
        justify: {
            control: "select",
            options: ["start", "center", "end", "between"],
        },
        wrap: { control: "boolean" },
        size: {
            control: "select",
            options: ["inherit", "sm", "md", "lg"],
            mapping: { inherit: undefined },
        },
    },
    render: (args) => ({
        props: args,
        moduleMetadata: { imports: [DsInline] },
        template: `
            <ds-inline
                [gap]="gap"
                [align]="align"
                [justify]="justify"
                [wrap]="wrap"
                [size]="size"
            >
                <span style="padding: var(--ds-space-2) var(--ds-space-3); border: 1px solid var(--ds-color-primary-border); border-radius: var(--ds-radius-full); background: var(--ds-color-primary-subtle); color: var(--ds-color-primary);">Primary</span>
                <span style="padding: var(--ds-space-2) var(--ds-space-3); border: 1px solid var(--ds-color-info-border); border-radius: var(--ds-radius-full); background: var(--ds-color-info-subtle); color: var(--ds-color-info);">Info</span>
                <span style="padding: var(--ds-space-2) var(--ds-space-3); border: 1px solid var(--ds-color-border-strong); border-radius: var(--ds-radius-full); color: var(--ds-color-text-muted);">Outline</span>
            </ds-inline>
        `,
    }),
};

export default meta;
type Story = StoryObj<DsInline>;

export const Default: Story = {};

export const Wrapped: Story = {
    args: { wrap: true, justify: "between" },
};
