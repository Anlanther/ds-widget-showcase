import type { Meta, StoryObj } from "@storybook/angular-vite";
import { DsPaginator } from "./paginator";

interface PaginatorStoryArgs {
    length: number;
    pageIndex: number;
    pageSize: number;
    showPageSize: boolean;
    showRangeLabel: boolean;
    showFirstLastButtons: boolean;
    disabled: boolean;
    size: "sm" | "md" | "lg";
}

const meta: Meta<PaginatorStoryArgs> = {
    title: "Data/Paginator",
    parameters: {
        docs: {
            description: {
                component: `\`ds-paginator\` from \`@design-system/data\` renders page navigation with range text, page-size selection, and numbered page buttons.

### When to use

- Use with paged tables or collections when users need to move between pages or change the page size.

### When not to use

- Use \`ds-tabs\` or router links for navigating between app pages.
- Omit the paginator when all items fit on one page.

### How to use

- Set \`length\`, two-way \`pageIndex\` and \`pageSize\`, \`pageSizeOptions\`, \`showPageSize\`, \`showRangeLabel\`, \`showFirstLastButtons\`, \`disabled\`, \`ariaLabel\`, and label inputs; listen to \`page\` for page or page-size changes.
- It has no projection slots.
- Leave \`size\` unset to inherit the surrounding density, or set \`sm\`, \`md\`, or \`lg\` for a local override.

### Related

- libs/design-system/data/docs/design-system-components-data.md`,
            },
        },
    },
    args: {
        length: 120,
        pageIndex: 1,
        pageSize: 10,
        showPageSize: true,
        showRangeLabel: true,
        showFirstLastButtons: true,
        disabled: false,
    },
    argTypes: {
        size: {
            control: "select",
            options: ["inherit", "sm", "md", "lg"],
            mapping: { inherit: undefined },
        },
    },
    render: (args) => ({
        props: { ...args },
        moduleMetadata: { imports: [DsPaginator] },
        template: `
            <ds-paginator
                [length]="length"
                [(pageIndex)]="pageIndex"
                [(pageSize)]="pageSize"
                [showPageSize]="showPageSize"
                [showRangeLabel]="showRangeLabel"
                [showFirstLastButtons]="showFirstLastButtons"
                [disabled]="disabled"
                [size]="size"
            />
        `,
    }),
};

export default meta;
type Story = StoryObj<PaginatorStoryArgs>;

export const Default: Story = {};

export const Empty: Story = {
    args: { length: 0 },
};

export const Disabled: Story = {
    args: { disabled: true },
};
