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
