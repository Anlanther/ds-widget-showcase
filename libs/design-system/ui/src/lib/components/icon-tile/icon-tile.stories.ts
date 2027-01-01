import type { Meta, StoryObj } from "@storybook/angular-vite";
import { DsIconTile } from "./icon-tile";

const meta: Meta<DsIconTile> = {
    title: "Components/Icon Tile",
    parameters: {
        docs: {
            description: {
                component: `\`ds-icon-tile\` from \`@design-system/ui\` renders a tone-colored square or circular icon container built on \`ds-icon\`.

### When to use

- Use to give an icon visual emphasis in headers, cards, empty states, and metric contexts.

### When not to use

- Use \`ds-icon\` for plain inline icons, \`ds-icon-button\` for clickable icon actions, and \`ds-badge\` for compact status labels.

### How to use

- Set required \`icon\`, plus \`tone\`, \`scale\`, and optional \`label\` (which adds \`role="img"\`); omit \`label\` when the tile is decorative.
- Leave \`size\` unset to inherit the surrounding density, or set \`sm\`, \`md\`, or \`lg\` for a local override.

### Related

- libs/design-system/ui/docs/design-system-components-display.md`,
            },
        },
    },
    component: DsIconTile,
    args: {
        icon: "sparkles",
        tone: "primary",
        scale: "md",
    },
    argTypes: {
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
        scale: { control: "select", options: ["sm", "md", "lg"] },
        size: {
            control: "select",
            options: ["inherit", "sm", "md", "lg"],
            mapping: { inherit: undefined },
        },
        label: { control: "text" },
    },
};

export default meta;
type Story = StoryObj<DsIconTile>;

export const Primary: Story = {};

export const Neutral: Story = {
    args: { icon: "grid", tone: "neutral" },
};

export const Success: Story = {
    args: { icon: "check", tone: "success" },
};

export const Warning: Story = {
    args: { icon: "alert-triangle", tone: "warning" },
};

export const Danger: Story = {
    args: { icon: "trash", tone: "danger" },
};

export const Outline: Story = {
    args: { icon: "star", tone: "outline" },
};

export const Small: Story = {
    args: { icon: "plus", scale: "sm" },
};

export const Large: Story = {
    args: { icon: "alert-triangle", tone: "danger", scale: "lg" },
};
