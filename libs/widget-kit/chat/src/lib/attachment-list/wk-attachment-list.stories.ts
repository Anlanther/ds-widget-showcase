import type { Meta, StoryObj } from "@storybook/angular-vite";
import { fn } from "storybook/test";
import { WkAttachmentList } from "./wk-attachment-list";

const attachmentRemoved = fn().mockName("wk-attachment-list.removed");
const attachmentPreviewed = fn().mockName("wk-attachment-list.previewed");

const meta: Meta<WkAttachmentList> = {
    title: "Widget Kit/Chat/Attachment List",
    component: WkAttachmentList,
    parameters: {
        docs: {
            description: {
                component: `\`wk-attachment-list\` from \`@widget-kit/chat\` renders chat attachments as removable or read-only chips with preview events.

### When to use

- Use in chat composers, user messages, and message bubbles when attachments should appear as compact chips.
- Use when users can preview an attachment or remove it before sending.

### When not to use

- Use \`ds-chip-list\` directly for generic non-chat tags.
- Do not use for full file management or upload progress; use a form file upload component instead.

### How to use

- Pass \`attachments\`, optionally set \`removable\`, \`ariaLabel\`, \`removeLabel\`, and \`testId\`, and listen to \`removed\` and \`previewed\`.
- The list renders nothing when \`attachments\` is empty.

### Related

- libs/widget-kit/chat/docs/chat.md
- libs/design-system/forms/docs/design-system-components-forms-chips.md`,
            },
        },
    },
    args: {
        removable: true,
        ariaLabel: "Attachments",
        removeLabel: "Remove attachment",
        attachments: [
            { id: "att-1", name: "report.pdf", size: 184320 },
            { id: "att-2", name: "diagram.png", size: 5242880 },
        ],
    },
    render: (args) => ({
        props: {
            ...args,
            onRemoved: attachmentRemoved,
            onPreviewed: attachmentPreviewed,
        },
        moduleMetadata: { imports: [WkAttachmentList] },
        template: `
            <div style="padding: var(--ds-card-padding);">
                <wk-attachment-list
                    [attachments]="attachments"
                    [removable]="removable"
                    [ariaLabel]="ariaLabel"
                    [removeLabel]="removeLabel"
                    (removed)="onRemoved($event)"
                    (previewed)="onPreviewed($event)"
                />
            </div>
        `,
    }),
};

export default meta;
type Story = StoryObj<WkAttachmentList>;

export const Default: Story = {};

export const ReadOnly: Story = {
    args: { removable: false },
};

export const Empty: Story = {
    args: { attachments: [] },
};

export const MobileViewport: Story = {
    args: {
        attachments: [
            {
                id: "att-long",
                name: "quarterly-workspace-export-with-a-long-file-name.pdf",
                size: 184320,
            },
        ],
    },
    parameters: {
        viewport: {
            defaultViewport: "mobilePortrait",
        },
    },
};
