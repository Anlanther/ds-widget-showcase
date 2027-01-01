import type { Meta, StoryObj } from "@storybook/angular-vite";
import { DsIconButton } from "../icon-button/icon-button";
import { DsBanner, DsBannerAction } from "./banner";

const meta: Meta<DsBanner> = {
    title: "Components/Banner",
    parameters: {
        docs: {
            description: {
                component: `\`ds-banner\` from \`@design-system/ui\` renders an inline status or alert callout with a tone, optional icon, and an action slot.

### When to use

- Use for persistent inline feedback, validation summaries, or contextual notices that sit within page or widget content.

### When not to use

- Use \`ds-snackbar\` or \`DsSnackbarService\` for transient notifications.
- Use \`ds-dialog\` for blocking confirmations, and form field \`error\` and \`hint\` inputs for field-level messages.

### How to use

- Set \`tone\`, optional \`icon\`, and \`role\`; project body content by default and mark projected actions with \`dsBannerAction\`.
- Leave \`size\` unset to inherit the surrounding density, or set \`sm\`, \`md\`, or \`lg\` for a local override.

### Related

- libs/design-system/ui/docs/design-system-components-display.md
- libs/design-system/overlays/docs/design-system-components-overlays-snackbar.md`,
            },
        },
    },
    component: DsBanner,
    args: {
        tone: "info",
        icon: "alert-triangle",
        role: "status",
    },
    argTypes: {
        tone: {
            control: "select",
            options: ["info", "success", "warning", "danger"],
        },
        icon: { control: "text" },
        role: { control: "select", options: ["status", "alert", "note"] },
        size: {
            control: "select",
            options: ["inherit", "sm", "md", "lg"],
            mapping: { inherit: undefined },
        },
    },
    render: (args) => ({
        props: args,
        moduleMetadata: {
            imports: [DsBanner, DsBannerAction, DsIconButton],
        },
        template: `
            <ds-banner [tone]="tone" [icon]="icon" [role]="role" [size]="size">
                This is a {{ tone }} banner message.
                <ds-icon-button
                    dsBannerAction
                    icon="x"
                    label="Dismiss"
                    size="sm"
                />
            </ds-banner>
        `,
    }),
};

export default meta;
type Story = StoryObj<DsBanner>;

export const Info: Story = {};

export const Success: Story = {
    args: { tone: "success", icon: "check" },
};

export const Warning: Story = {
    args: { tone: "warning" },
};

export const Danger: Story = {
    args: { tone: "danger", role: "alert" },
};
