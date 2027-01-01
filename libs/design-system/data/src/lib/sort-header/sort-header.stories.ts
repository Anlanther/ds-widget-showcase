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
    parameters: {
        docs: {
            description: {
                component: `\`ds-sort-header\` from \`@design-system/data\` is a standalone sortable header button with direction chevrons, used by \`ds-table\` and custom headers.

### When to use

- Use with \`ds-table\` sortable columns or in custom table headers that need the shared sort affordance and accessibility behavior.

### When not to use

- Use \`ds-button\` as a generic control when you do not need sort direction semantics.
- Use \`ds-table\` with \`sortable: true\` columns for ordinary tables.

### How to use

- Set required \`columnId\`, optional \`label\` or projected label content, \`direction\`, \`startDirection\`, \`disabled\`, and \`ariaLabel\`; listen to \`sortRequest\` for the next direction.
- Leave \`size\` unset to inherit the surrounding density, or set \`sm\`, \`md\`, or \`lg\` for a local override.

### Related

- libs/design-system/data/docs/design-system-components-data.md`,
            },
        },
    },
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
