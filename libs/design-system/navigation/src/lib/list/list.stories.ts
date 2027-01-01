import type { Meta, StoryObj } from "@storybook/angular-vite";
import { DsBadge } from "@design-system/ui";
import { DsList } from "./list";
import { DsListItem, DsListItemTrailing } from "./list-item";

const meta: Meta<DsList> = {
    title: "Components/List",
    component: DsList,
    args: {
        dense: false,
        bordered: true,
        divided: true,
        inset: "none",
    },
    argTypes: {
        inset: { control: "select", options: ["none", "sm", "md"] },
        size: {
            control: "select",
            options: ["inherit", "sm", "md", "lg"],
            mapping: { inherit: undefined },
        },
    },
    render: (args) => ({
        props: args,
        moduleMetadata: {
            imports: [DsBadge, DsList, DsListItem, DsListItemTrailing],
        },
        template: `
            <ds-list
                [dense]="dense"
                [bordered]="bordered"
                [divided]="divided"
                [inset]="inset"
                [size]="size"
                ariaLabel="Workspace actions"
            >
                <ds-list-item
                    heading="Overview"
                    description="Project summary and activity"
                    icon="home"
                    [clickable]="true"
                    [selected]="true"
                />
                <ds-list-item
                    heading="Members"
                    description="Invite and manage access"
                    icon="users"
                    meta="12"
                    [clickable]="true"
                    trailingIcon="chevron-right"
                />
                <ds-list-item
                    heading="Alerts"
                    description="Unread notifications"
                    icon="bell"
                    [clickable]="true"
                >
                    <ds-badge
                        dsListItemTrailing
                        variant="danger"
                        size="sm"
                        label="3"
                    />
                </ds-list-item>
                <ds-list-item
                    heading="Settings"
                    icon="settings"
                    href="#settings"
                    trailingIcon="chevron-right"
                />
                <ds-list-item
                    heading="Disabled item"
                    icon="lock"
                    [clickable]="true"
                    [disabled]="true"
                />
            </ds-list>
        `,
    }),
};

export default meta;
type Story = StoryObj<DsList>;

export const Default: Story = {};

export const Dense: Story = {
    args: { dense: true },
};
