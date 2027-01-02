import {
    type Meta,
    type StoryObj,
} from "@storybook/angular-vite";
import {
    widgetDialogCloseConfirmCancelled,
    widgetDialogCloseConfirmConfirmed,
} from "../../../../../../storybook";
import { WidgetDialogCloseConfirm } from "./widget-dialog-close-confirm";

interface CloseConfirmStoryArgs {
    title: string;
}

const meta: Meta<CloseConfirmStoryArgs> = {
    title: "Showcase/Workbench/Widget Dialog Close Confirm",
    component: WidgetDialogCloseConfirm,
    parameters: {
        docs: {
            description: {
                component: `\`app-widget-dialog-close-confirm\` confirms closing a widget dialog that declares \`confirmClose\` so unsaved widget state is not lost.

### When to use

- Use inside \`app-widget-dialog-window\` before closing a dialog that requires confirmation.

### When not to use

- Use \`app-workspace-delete-dialog\` for workspace deletion confirmation.

### How to use

- Set required \`title\`; listen to \`cancelled\` and \`confirmed\`.

### Related

- apps/showcase/docs/widget-dialogs.md
- apps/showcase/src/app/features/workbench/components/widget-dialog/widget-dialog-close-confirm.ts`,
            },
        },
    },
    args: { title: "Core Grid" },
    render: (args) => ({
        props: {
            ...args,
            onCancelled: widgetDialogCloseConfirmCancelled,
            onConfirmed: widgetDialogCloseConfirmConfirmed,
        },
        template: `
            <app-widget-dialog-close-confirm
                [title]="title"
                (cancelled)="onCancelled()"
                (confirmed)="onConfirmed()"
            />
        `,
    }),
};

export default meta;
type Story = StoryObj<CloseConfirmStoryArgs>;

export const Default: Story = {};

export const MobileViewport: Story = {
    parameters: {
        viewport: { defaultViewport: "mobilePortrait" },
    },
};
