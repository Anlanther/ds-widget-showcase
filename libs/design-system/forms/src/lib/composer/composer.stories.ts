import type { Meta, StoryObj } from "@storybook/angular-vite";
import { DsComposer } from "./composer";

const meta: Meta<DsComposer> = {
    title: "Forms/Composer",
    parameters: {
        docs: {
            description: {
                component: `\`ds-composer\` from \`@design-system/forms\` is a chat and comment composer with an auto-growing textarea, send/stop and attach controls, streaming state, and Angular forms support.

### When to use

- Use for chat messages, comments, and prompt drafts where users send short text and optionally attach files.

### When not to use

- Use \`ds-input\` for single-line text fields and \`ds-rich-text-editor\` for long-form or formatted content.
- Use \`ds-file-upload\` when the task is only file selection.

### How to use

- Set two-way \`value\`, \`placeholder\`, \`ariaLabel\`, \`attachLabel\`, \`sendLabel\`, \`stopLabel\`, \`streaming\`, \`showAttach\`, \`clearOnSubmit\`, \`maxlength\`, and \`rows\`; project extra actions with \`[dsComposerActions]\`. \`streaming\` replaces send with stop and preserves the draft on Enter.
- Listen to \`submitted\`, \`stopped\`, and \`attachRequested\`.
- Leave \`size\` unset to inherit the surrounding density, or set \`sm\`, \`md\`, or \`lg\` for a local override.

### Related

- libs/design-system/forms/docs/design-system-components-forms-upload-composer.md`,
            },
        },
    },
    component: DsComposer,
    args: {
        placeholder: "Write a message",
        ariaLabel: "Message",
        streaming: false,
        disabled: false,
        readonly: false,
        showAttach: true,
        clearOnSubmit: true,
        rows: 1,
        value: "",
    },
    argTypes: {
        size: {
            control: "select",
            options: ["inherit", "sm", "md", "lg"],
            mapping: { inherit: undefined },
        },
        value: { control: "text" },
    },
};

export default meta;
type Story = StoryObj<DsComposer>;

export const Default: Story = {};

export const WithDraft: Story = {
    args: { value: "Draft a short project update." },
};

export const Streaming: Story = {
    args: { streaming: true },
};

export const Disabled: Story = {
    args: { disabled: true },
};
