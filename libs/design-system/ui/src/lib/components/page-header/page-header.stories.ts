import type { Meta, StoryObj } from "@storybook/angular-vite";
import { DsBadge } from "../badge/badge";
import { DsButton } from "../button/button";
import { DsPageHeader } from "./page-header";

const meta: Meta<DsPageHeader> = {
    title: "Components/Page Header",
    parameters: {
        docs: {
            description: {
                component: `\`ds-page-header\` from \`@design-system/ui\` renders a page or section heading group with an optional id, description, heading level, and end-aligned projected content.

### When to use

- Use at the top of a page or major section for the primary heading, supporting description, and summary or action content.

### When not to use

- Use \`ds-header\` for compact card, dialog, and panel headers.
- Use plain heading elements for simple in-content headings.

### How to use

- Set required \`heading\`, plus \`headingId\`, \`description\`, and \`level\`; projected content renders on the end side for summaries, badges, and actions.
- Leave \`size\` unset to inherit the surrounding density, or set \`sm\`, \`md\`, or \`lg\` for a local override.

### Related

- libs/design-system/ui/docs/design-system-components-display.md
- libs/design-system/ui/docs/design-system-components-containers.md`,
            },
        },
    },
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
