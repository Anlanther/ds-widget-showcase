import type { Meta, StoryObj } from "@storybook/angular-vite";
import {
    DsButton,
    DsIconButton,
} from "@design-system/ui";
import {
    DsToolbar,
    DsToolbarCenter,
    DsToolbarEnd,
    DsToolbarStart,
} from "./toolbar";

const meta: Meta<DsToolbar> = {
    title: "Layout/Toolbar",
    parameters: {
        docs: {
            description: {
                component: `\`ds-toolbar\` from \`@design-system/layout\` is a horizontal action bar with start, center, and end projection areas.

### When to use

- Use for page or panel action bars that group primary controls, filters, and overflow actions.

### When not to use

- Use \`ds-tab-bar\` or \`ds-tabs\` for navigation destinations, \`ds-inline\` for simple horizontal groups, and \`ds-stack\` for vertical layout.

### How to use

- Set \`variant\`, \`sticky\`, and \`ariaLabel\`; project content with \`[dsToolbarStart]\`, \`[dsToolbarCenter]\`, and \`[dsToolbarEnd]\`, or default content in the center area.
- Leave \`size\` unset to inherit the surrounding density, or set \`sm\`, \`md\`, or \`lg\` for a local override.

### Related

- libs/design-system/layout/docs/design-system-components-layout.md
- libs/design-system/navigation/docs/design-system-components-navigation.md`,
            },
        },
    },
    component: DsToolbar,
    args: {
        variant: "default",
        ariaLabel: "Project toolbar",
        sticky: false,
    },
    argTypes: {
        variant: {
            control: "select",
            options: ["default", "flat", "raised", "sunken"],
        },
        size: {
            control: "select",
            options: ["inherit", "sm", "md", "lg"],
            mapping: { inherit: undefined },
        },
    },
    render: (args) => ({
        props: args,
        moduleMetadata: {
            imports: [
                DsToolbar,
                DsToolbarStart,
                DsToolbarCenter,
                DsToolbarEnd,
                DsButton,
                DsIconButton,
            ],
        },
        template: `
            <ds-toolbar [variant]="variant" [size]="size" [sticky]="sticky">
                <div dsToolbarStart style="display: flex; align-items: center; gap: var(--ds-space-2);">
                    <ds-icon-button icon="menu" label="Open navigation" />
                    <strong>Workspace</strong>
                </div>
                <span dsToolbarCenter style="color: var(--ds-color-text-muted); font-size: var(--ds-font-size-sm);">
                    Last saved a moment ago
                </span>
                <div dsToolbarEnd style="display: flex; align-items: center; gap: var(--ds-space-2);">
                    <ds-button variant="secondary">Share</ds-button>
                    <ds-button>Publish</ds-button>
                </div>
            </ds-toolbar>
        `,
    }),
};

export default meta;
type Story = StoryObj<DsToolbar>;

export const Default: Story = {};

export const Raised: Story = {
    args: { variant: "raised" },
};
