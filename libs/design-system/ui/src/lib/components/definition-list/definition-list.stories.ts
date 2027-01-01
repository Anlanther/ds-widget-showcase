import type { Meta, StoryObj } from "@storybook/angular-vite";
import { DsBadge } from "../badge/badge";
import { DsDefinitionItem, DsDefinitionList } from "./definition-list";

interface DefinitionListStoryArgs {
    size: "sm" | "md" | "lg";
}

const meta: Meta<DefinitionListStoryArgs> = {
    title: "Components/Definition List",
    parameters: {
        docs: {
            description: {
                component: `\`ds-definition-list\` from \`@design-system/ui\` renders semantic label and value facts with \`ds-definition-item\` templates projected through \`[dsDefinitionItem]\`.

### When to use

- Use for compact key-value summaries such as status, owners, metadata, and release facts.

### When not to use

- Use \`ds-table\` for sortable or dense tabular data, and \`ds-key-metrics\` for prominent numeric highlights.
- Use form controls for editable values.

### How to use

- Project \`<ng-template dsDefinitionItem label="...">\` items; each \`ds-definition-item\` requires \`label\` and renders its value template inside \`<dd>\`.
- Leave \`size\` on the container unset to inherit the surrounding density, or set \`sm\`, \`md\`, or \`lg\` for a local override.

### Related

- libs/design-system/ui/docs/design-system-components-containers.md`,
            },
        },
    },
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
