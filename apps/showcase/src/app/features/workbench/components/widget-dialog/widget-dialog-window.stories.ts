import {
    applicationConfig,
    type Meta,
    type StoryObj,
} from "@storybook/angular-vite";
import type { Provider } from "@angular/core";
import {
    createMockWidgetDialogInstance,
    createWidgetDialogStoreStub,
    workbenchStoryProviders,
} from "../../../../../../storybook";
import { WidgetDialogStore } from "../../state/widget-dialog/widget-dialog.store";
import type { WidgetDialogInstance } from "../../state/widget-dialog/widget-dialog.model";
import { WidgetDialogWindow } from "./widget-dialog-window";

interface WidgetDialogWindowStoryArgs {
    instance: WidgetDialogInstance;
}

function dialogWindowProviders(): Provider[] {
    return [
        ...workbenchStoryProviders(),
        {
            provide: WidgetDialogStore,
            useValue: createWidgetDialogStoreStub(),
        },
    ];
}

const meta: Meta<WidgetDialogWindowStoryArgs> = {
    title: "Showcase/Workbench/Widget Dialog Window",
    component: WidgetDialogWindow,
    parameters: {
        docs: {
            description: {
                component: `\`app-widget-dialog-window\` renders one widget dialog instance inside a resizable, maximizable, movable design system dialog with bottom-sheet behavior below \`sm\` and optional close confirmation.

### When to use

- Use inside \`app-widget-dialog-host\` to render a dialog opened by a host command.

### When not to use

- Use \`ds-dialog\` directly for host dialogs that are not widget dialogs.

### How to use

- Set required \`instance\`; the window renders the widget remote through \`app-remote-widget\` and keeps size, maximize, and close state in \`WidgetDialogStore\`.

### Related

- apps/showcase/docs/widget-dialogs.md
- apps/showcase/src/app/features/workbench/components/widget-dialog/widget-dialog-window.ts`,
            },
        },
    },
    args: {
        instance: createMockWidgetDialogInstance(),
    },
};

export default meta;
type Story = StoryObj<WidgetDialogWindowStoryArgs>;

export const Default: Story = {
    decorators: [
        applicationConfig({ providers: dialogWindowProviders() }),
    ],
};

export const Maximized: Story = {
    args: {
        instance: createMockWidgetDialogInstance({ maximized: true }),
    },
    decorators: [
        applicationConfig({ providers: dialogWindowProviders() }),
    ],
};

export const ConfirmClose: Story = {
    args: {
        instance: createMockWidgetDialogInstance({ confirmClose: true }),
    },
    decorators: [
        applicationConfig({ providers: dialogWindowProviders() }),
    ],
};

export const MobileViewport: Story = {
    decorators: [
        applicationConfig({ providers: dialogWindowProviders() }),
    ],
    parameters: {
        viewport: { defaultViewport: "mobilePortrait" },
    },
};
