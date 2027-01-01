import type { Meta, StoryObj } from "@storybook/angular-vite";
import { DsBadge } from "../badge/badge";
import { DsButton } from "../button/button";
import { DsPageHeader } from "./page-header";

const meta: Meta<DsPageHeader> = {
    title: "Components/Page Header",
    component: DsPageHeader,
    args: {
        heading: "App directory",
        headingId: undefined,
        description:
            "Browse and discover every app available in this showcase.",
        level: 1,
    },
    argTypes: {
        heading: { control: "text" },
        description: { control: "text" },
        level: { control: "select", options: [1, 2, 3] },
        size: {
            control: "select",
            options: ["inherit", "sm", "md", "lg"],
            mapping: { inherit: undefined },
        },
    },
    render: (args) => ({
        props: args,
        moduleMetadata: { imports: [DsPageHeader, DsBadge, DsButton] },
        template: `
            <ds-page-header
                [heading]="heading"
                [description]="description"
                [level]="level"
                [size]="size"
            >
                <ds-badge variant="outline" [pill]="true">12 apps</ds-badge>
                <ds-button variant="primary" iconStart="plus">Create app</ds-button>
            </ds-page-header>
        `,
    }),
};

export default meta;
type Story = StoryObj<DsPageHeader>;

export const Default: Story = {};

export const Section: Story = {
    args: {
        heading: "Favourites",
        description: "Apps you starred for quick access.",
        level: 2,
    },
};
