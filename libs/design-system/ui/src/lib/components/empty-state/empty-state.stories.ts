import type { Meta, StoryObj } from "@storybook/angular-vite";
import { DsButton } from "../button/button";
import { DsEmptyState } from "./empty-state";

const meta: Meta<DsEmptyState> = {
    title: "Components/Empty State",
    parameters: {
        docs: {
            description: {
                component: `\`ds-empty-state\` from \`@design-system/ui\` displays an empty, loading, or error state with an optional icon tile, heading, description, and projected actions.

### When to use

- Use when a collection, widget, or page section has no data, is loading, or cannot show content.

### When not to use

- Use \`ds-spinner\` or \`ds-progress\` for compact inline loading, and \`ds-banner\` for inline validation or status messages.
- Use \`ds-snackbar\` for transient notifications.

### How to use

- Set \`loading\`, \`icon\`, \`tone\`, \`heading\`, \`description\`, \`framed\`, and \`fill\`; projected content renders as the action area and is hidden when empty.
- Set both \`fill\` and \`framed\` for full-body widget states.
- Leave \`size\` unset to inherit the surrounding density, or set \`sm\`, \`md\`, or \`lg\` for a local override.

### Related

- libs/design-system/ui/docs/design-system-components-display.md
- docs/loading-states.md`,
            },
        },
    },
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
