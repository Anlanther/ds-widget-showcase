import type { Meta, StoryObj } from "@storybook/angular-vite";
import { DsSortHeader } from "./sort-header";

interface SortHeaderStoryArgs {
    columnId: string;
    label: string;
    direction: "asc" | "desc" | null;
    disabled: boolean;
    size: "sm" | "md" | "lg";
}

const meta: Meta<SortHeaderStoryArgs> = {
    title: "Data/Sort Header",
    args: {
        columnId: "name",
        label: "Name",
        direction: "asc",
        disabled: false,
    },
    argTypes: {
        direction: { control: "inline-radio", options: [null, "asc", "desc"] },
        size: {
            control: "select",
            options: ["inherit", "sm", "md", "lg"],
            mapping: { inherit: undefined },
        },
    },
    render: (args) => ({
        props: { ...args },
        moduleMetadata: { imports: [DsSortHeader] },
        template: `
            <div style="padding: var(--ds-space-4); background: var(--ds-color-surface-muted); border-bottom: 1px solid var(--ds-color-border);">
                <ds-sort-header
                    [columnId]="columnId"
                    [label]="label"
                    [direction]="direction"
                    [disabled]="disabled"
                    [size]="size"
                    (sortRequest)="direction = $event"
                />
            </div>
        `,
    }),
};

export default meta;
type Story = StoryObj<SortHeaderStoryArgs>;

export const Ascending: Story = {};

export const Descending: Story = {
    args: { direction: "desc" },
};

export const Inactive: Story = {
    args: { direction: null },
};
