import type { Meta, StoryObj } from "@storybook/angular-vite";
import { DsDragHandle } from "./drag-handle";

const meta: Meta<DsDragHandle> = {
    title: "Components/DragHandle",
    parameters: {
        docs: {
            description: {
                component: `\`ds-drag-handle\` from \`@design-system/ui\` renders the shared six-dot drag handle, either as a decorative indicator or as a keyboard-focusable button when \`label\` is set.

### When to use

- Use for draggable rows, cards, and lists where a visible handle communicates the drag affordance.

### When not to use

- Use \`ds-icon-button\` for ordinary icon actions, and do not use it as decoration where the whole row is already obviously draggable unless the handle provides value.

### How to use

- Set \`label\` to make it interactive and accessible, and optionally \`title\`, \`disabled\`, and \`active\`; omit \`label\` for an \`aria-hidden\` decorative handle.
- Leave \`size\` unset to inherit the surrounding density, or set \`sm\`, \`md\`, or \`lg\` for a local override.

### Related

- libs/design-system/ui/docs/design-system-components.md
- libs/design-system/tree/docs/design-system-components-tree.md`,
            },
        },
    },
    component: DsDragHandle,
    args: {
        label: "Move item",
        title: "Drag to reorder",
        active: false,
        disabled: false,
    },
    argTypes: {
        size: {
            control: "select",
            options: ["inherit", "sm", "md", "lg"],
            mapping: { inherit: undefined },
        },
    },
};

export default meta;
type Story = StoryObj<DsDragHandle>;

export const Default: Story = {};

export const Decorative: Story = {
    args: {
        label: "",
        title: "",
    },
};

export const Active: Story = {
    args: {
        active: true,
    },
};

export const Disabled: Story = {
    args: {
        disabled: true,
    },
};

export const Small: Story = {
    args: {
        size: "sm",
    },
};

export const Large: Story = {
    args: {
        size: "lg",
    },
};
