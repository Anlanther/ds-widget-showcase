import type { Meta, StoryObj } from "@storybook/angular-vite";
import { DsBadge } from "../badge/badge";
import { DsDefinitionItem, DsDefinitionList } from "./definition-list";

interface DefinitionListStoryArgs {
    size: "sm" | "md" | "lg";
}

const meta: Meta<DefinitionListStoryArgs> = {
    title: "Components/Definition List",
    component: DsDefinitionList,
    args: {
    },
    argTypes: {
        size: {
            control: "select",
            options: ["inherit", "sm", "md", "lg"],
            mapping: { inherit: undefined },
        },
    },
    render: (args) => ({
        props: args,
        moduleMetadata: {
            imports: [DsDefinitionList, DsDefinitionItem, DsBadge],
        },
        template: `
            <ds-definition-list [size]="size">
                <ng-template dsDefinitionItem label="Status">Active</ng-template>
                <ng-template dsDefinitionItem label="Owner">
                    Platform Engineering
                </ng-template>
                <ng-template dsDefinitionItem label="Maintainers">
                    Platform Engineering, Design Systems
                </ng-template>
                <ng-template dsDefinitionItem label="Release">
                    <ds-badge variant="success">Available v1.2.0</ds-badge>
                </ng-template>
                <ng-template dsDefinitionItem label="Notes">
                    Definition values accept projected content, including badges,
                    conditional sections, pipes, and test attributes.
                </ng-template>
            </ds-definition-list>
        `,
    }),
};

export default meta;
type Story = StoryObj<DefinitionListStoryArgs>;

export const Default: Story = {};

export const Narrow: Story = {
    parameters: {
        viewport: {
            defaultViewport: "mobileSmall",
        },
    },
};

export const Small: Story = {
    args: { size: "sm" },
};

export const Large: Story = {
    args: { size: "lg" },
};
