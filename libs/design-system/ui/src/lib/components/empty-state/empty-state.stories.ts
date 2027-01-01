import type { Meta, StoryObj } from "@storybook/angular-vite";
import { DsButton } from "../button/button";
import { DsEmptyState } from "./empty-state";

const meta: Meta<DsEmptyState> = {
    title: "Components/Empty State",
    component: DsEmptyState,
    args: {
        loading: false,
        icon: "grid",
        tone: "neutral",
        heading: "Nothing here yet",
        description: "Items you add will appear in this area.",
        framed: true,
        fill: false,
    },
    argTypes: {
        loading: { control: "boolean" },
        icon: { control: "text" },
        tone: {
            control: "select",
            options: [
                "neutral",
                "primary",
                "success",
                "warning",
                "danger",
                "info",
                "outline",
            ],
        },
        heading: { control: "text" },
        description: { control: "text" },
        framed: { control: "boolean" },
        fill: { control: "boolean" },
        size: {
            control: "select",
            options: ["inherit", "sm", "md", "lg"],
            mapping: { inherit: undefined },
        },
    },
    render: (args) => ({
        props: args,
        moduleMetadata: { imports: [DsEmptyState, DsButton] },
        template: `
            <ds-empty-state
                [loading]="loading"
                [loadingLabel]="'Loading'"
                [icon]="icon"
                [tone]="tone"
                [heading]="heading"
                [description]="description"
                [framed]="framed"
                [fill]="fill"
                [size]="size"
            >
                <ds-button variant="outline" iconStart="plus">
                    Add item
                </ds-button>
            </ds-empty-state>
        `,
    }),
};

export default meta;
type Story = StoryObj<DsEmptyState>;

export const Default: Story = {};

export const Loading: Story = {
    args: {
        loading: true,
        heading: undefined,
        description: "Loading items",
    },
};

export const ErrorState: Story = {
    args: {
        icon: "alert-triangle",
        tone: "danger",
        heading: "Something went wrong",
        description: "The items could not be loaded.",
    },
};
