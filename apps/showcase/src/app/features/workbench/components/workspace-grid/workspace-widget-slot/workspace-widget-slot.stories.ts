import {
    applicationConfig,
    type Meta,
    type StoryObj,
} from "@storybook/angular-vite";
import type { Provider } from "@angular/core";
import {
    createMockWorkspaceWidget,
    workbenchStoryProviders,
    workspaceWidgetSlotAction,
    workspaceWidgetSlotFrameAction,
    workspaceWidgetSlotToggleMaximize,
    type RemoteWidgetLoaderStubOptions,
} from "../../../../../../../storybook";
import type { WorkspaceWidget } from "../../../models/workbench.model";
import { WorkspaceWidgetSlot } from "./workspace-widget-slot";

interface WorkspaceWidgetSlotStoryArgs {
    widget: WorkspaceWidget;
    appId: string;
    workspaceId: string;
    loading: boolean;
    manageable: boolean;
    locked: boolean;
    readOnly: boolean;
    lockReason: string | undefined;
    readOnlyReason: string | undefined;
    collapsed: boolean;
    maximized: boolean;
    canMaximize: boolean;
}

function slotProviders(
    loader: RemoteWidgetLoaderStubOptions = {},
): Provider[] {
    return workbenchStoryProviders({ loader });
}

const meta: Meta<WorkspaceWidgetSlotStoryArgs> = {
    title: "Showcase/Workbench/Workspace Widget Slot",
    component: WorkspaceWidgetSlot,
    parameters: {
        docs: {
            description: {
                component: `\`app-workspace-widget-slot\` wraps a placed widget in the workspace grid or stack with locked, loading, collapsed, maximized, and frame action states.

### When to use

- Use inside \`app-workspace-grid-canvas\` and \`app-workspace-grid-stack\` for each placed widget.

### When not to use

- Use \`app-remote-widget\` directly only when composing a custom frame around widget content.

### How to use

- Set required \`widget\`, \`appId\`, and \`workspaceId\`, plus state inputs; listen to \`action\`, \`frameAction\`, and \`toggleMaximize\`.

### Related

- apps/showcase/docs/workspace-widgets.md
- apps/showcase/src/app/features/workbench/components/workspace-grid/workspace-widget-slot/workspace-widget-slot.ts`,
            },
        },
    },
    args: {
        widget: createMockWorkspaceWidget(),
        appId: "tab-core-dashboard",
        workspaceId: "workspace-typical-dashboard",
        loading: false,
        manageable: false,
        locked: false,
        readOnly: false,
        lockReason: undefined,
        readOnlyReason: undefined,
        collapsed: false,
        maximized: false,
        canMaximize: false,
    },
    render: (args) => ({
        props: {
            ...args,
            onAction: workspaceWidgetSlotAction,
            onFrameAction: workspaceWidgetSlotFrameAction,
            onToggleMaximize: workspaceWidgetSlotToggleMaximize,
        },
        template: `
            <div style="width: min(760px, 100%); height: 360px; padding: var(--ds-space-4);">
                <app-workspace-widget-slot
                    [widget]="widget"
                    [appId]="appId"
                    [workspaceId]="workspaceId"
                    [loading]="loading"
                    [manageable]="manageable"
                    [locked]="locked"
                    [readOnly]="readOnly"
                    [lockReason]="lockReason"
                    [readOnlyReason]="readOnlyReason"
                    [collapsed]="collapsed"
                    [maximized]="maximized"
                    [canMaximize]="canMaximize"
                    (action)="onAction($event)"
                    (frameAction)="onFrameAction($event)"
                    (toggleMaximize)="onToggleMaximize()"
                />
            </div>
        `,
    }),
};

export default meta;
type Story = StoryObj<WorkspaceWidgetSlotStoryArgs>;

export const Default: Story = {
    decorators: [applicationConfig({ providers: slotProviders() })],
};

export const Locked: Story = {
    args: {
        locked: true,
        lockReason: "Your role cannot view this widget.",
    },
    decorators: [applicationConfig({ providers: slotProviders() })],
};

export const Loading: Story = {
    args: { loading: true },
    decorators: [applicationConfig({ providers: slotProviders() })],
};

export const Manageable: Story = {
    args: { manageable: true, canMaximize: true },
    decorators: [applicationConfig({ providers: slotProviders() })],
};

export const MobileViewport: Story = {
    decorators: [applicationConfig({ providers: slotProviders() })],
    parameters: {
        viewport: { defaultViewport: "mobilePortrait" },
    },
};
