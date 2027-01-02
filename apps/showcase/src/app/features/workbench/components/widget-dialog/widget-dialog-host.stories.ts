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
    type WidgetDialogStoreStubOptions,
} from "../../../../../../storybook";
import { WidgetDialogStore } from "../../state/widget-dialog/widget-dialog.store";
import { WidgetDialogHost } from "./widget-dialog-host";

function dialogHostProviders(
    options: WidgetDialogStoreStubOptions = {},
): Provider[] {
    const instances = options.instances ?? [createMockWidgetDialogInstance()];
    return [
        ...workbenchStoryProviders(),
        {
            provide: WidgetDialogStore,
            useValue: createWidgetDialogStoreStub({ ...options, instances }),
        },
    ];
}

const meta: Meta<Record<string, never>> = {
    title: "Showcase/Workbench/Widget Dialog Host",
    component: WidgetDialogHost,
    parameters: {
        docs: {
            description: {
                component: `\`app-widget-dialog-host\` renders every active host-owned widget dialog window from \`WidgetDialogStore\`.

### When to use

- Use once in the shell or workspace host to render widget dialogs opened through host commands.

### When not to use

- Use \`app-widget-dialog-window\` directly when rendering one dialog instance.

### How to use

- It takes no inputs; dialogs are created and closed through \`WidgetDialogStore\` and host commands.

### Related

- apps/showcase/docs/widget-dialogs.md
- apps/showcase/src/app/features/workbench/components/widget-dialog/widget-dialog-host.ts`,
            },
        },
    },
};

export default meta;
type Story = StoryObj<Record<string, never>>;

export const Default: Story = {
    decorators: [applicationConfig({ providers: dialogHostProviders() })],
};

export const Empty: Story = {
    decorators: [
        applicationConfig({
            providers: dialogHostProviders({ instances: [] }),
        }),
    ],
};

export const ConfirmClose: Story = {
    decorators: [
        applicationConfig({
            providers: dialogHostProviders({
                instances: [
                    createMockWidgetDialogInstance({ confirmClose: true }),
                ],
            }),
        }),
    ],
};

export const MobileViewport: Story = {
    decorators: [applicationConfig({ providers: dialogHostProviders() })],
    parameters: {
        viewport: { defaultViewport: "mobilePortrait" },
    },
};
