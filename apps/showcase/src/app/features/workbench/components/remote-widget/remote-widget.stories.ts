import {
    applicationConfig,
    type Meta,
    type StoryObj,
} from "@storybook/angular-vite";
import type { Provider } from "@angular/core";
import type { WidgetDialogInputs } from "@shared-state/shared-state";
import type { WidgetFrameVariant } from "@widget-frame/widget-frame";
import {
    createMockWorkspaceWidget,
    remoteWidgetAction,
    remoteWidgetClose,
    remoteWidgetEdit,
    remoteWidgetMoveStart,
    remoteWidgetRemove,
    remoteWidgetToggleCollapse,
    remoteWidgetToggleMaximize,
    workbenchStoryProviders,
    type RemoteWidgetLoaderStubOptions,
} from "../../../../../../storybook";
import type { WorkspaceWidget } from "../../models/workbench.model";
import { RemoteWidget } from "./remote-widget";

interface RemoteWidgetStoryArgs {
    type: string;
    widget: WorkspaceWidget;
    workspaceId: string;
    appId: string;
    frameVariant: WidgetFrameVariant;
    title: string | undefined;
    manageable: boolean;
    collapsible: boolean;
    collapsed: boolean;
    movable: boolean;
    maximized: boolean;
    canMaximize: boolean;
    canClose: boolean;
    readOnly: boolean;
    dialog: WidgetDialogInputs | undefined;
}

function remoteWidgetProviders(
    loader: RemoteWidgetLoaderStubOptions = {},
): Provider[] {
    return workbenchStoryProviders({ loader });
}

const meta: Meta<RemoteWidgetStoryArgs> = {
    title: "Showcase/Workbench/Remote Widget",
    component: RemoteWidget,
    parameters: {
        docs: {
            description: {
                component: `\`app-remote-widget\` loads a widget remote at runtime and renders it inside the host-owned \`app-widget-frame\` with loading, error, disabled, and read-only states.

### When to use

- Use when the workspace grid or widget dialog needs to render a federated widget remote.

### When not to use

- Use \`WidgetStoryHost\` from \`@workspace/storybook\` for widget stories, and never import widget remote source into the host.

### How to use

- Set required \`type\`, \`widget\`, \`workspaceId\`, and \`appId\`, plus frame and state inputs; listen to the frame, action, and move outputs.
- The loader resolves through \`RemoteWidgetLoader\`, and widget metadata comes from \`WidgetCatalog\`.

### Related

- apps/showcase/docs/module-federation.md
- apps/showcase/src/app/features/workbench/components/remote-widget/remote-widget.ts`,
            },
        },
    },
    args: {
        type: "core-grid",
        widget: createMockWorkspaceWidget(),
        workspaceId: "workspace-typical-dashboard",
        appId: "tab-core-dashboard",
        frameVariant: "workspace",
        title: undefined,
        manageable: false,
        collapsible: true,
        collapsed: false,
        movable: false,
        maximized: false,
        canMaximize: false,
        canClose: false,
        readOnly: false,
        dialog: undefined,
    },
    render: (args) => ({
        props: {
            ...args,
            onAction: remoteWidgetAction,
            onEdit: remoteWidgetEdit,
            onRemove: remoteWidgetRemove,
            onToggleCollapse: remoteWidgetToggleCollapse,
            onClose: remoteWidgetClose,
            onToggleMaximize: remoteWidgetToggleMaximize,
            onMoveStart: remoteWidgetMoveStart,
        },
        template: `
            <div style="width: min(760px, 100%); height: 360px; padding: var(--ds-space-4);">
                <app-remote-widget
                    [type]="type"
                    [widget]="widget"
                    [workspaceId]="workspaceId"
                    [appId]="appId"
                    [frameVariant]="frameVariant"
                    [title]="title"
                    [manageable]="manageable"
                    [collapsible]="collapsible"
                    [collapsed]="collapsed"
                    [movable]="movable"
                    [maximized]="maximized"
                    [canMaximize]="canMaximize"
                    [canClose]="canClose"
                    [readOnly]="readOnly"
                    [dialog]="dialog"
                    (action)="onAction($event)"
                    (edit)="onEdit()"
                    (remove)="onRemove()"
                    (toggleCollapse)="onToggleCollapse()"
                    (close)="onClose()"
                    (toggleMaximize)="onToggleMaximize()"
                    (moveStart)="onMoveStart($event)"
                />
            </div>
        `,
    }),
};

export default meta;
type Story = StoryObj<RemoteWidgetStoryArgs>;

export const Default: Story = {
    decorators: [
        applicationConfig({ providers: remoteWidgetProviders() }),
    ],
};

export const Manageable: Story = {
    args: {
        manageable: true,
        collapsible: true,
        canMaximize: true,
        canClose: true,
    },
    decorators: [
        applicationConfig({ providers: remoteWidgetProviders() }),
    ],
};

export const ReadOnly: Story = {
    args: { readOnly: true },
    decorators: [
        applicationConfig({ providers: remoteWidgetProviders() }),
    ],
};

export const Loading: Story = {
    decorators: [
        applicationConfig({
            providers: remoteWidgetProviders({ pending: true }),
        }),
    ],
};

export const LoadError: Story = {
    decorators: [
        applicationConfig({
            providers: remoteWidgetProviders({
                error: "The widget remote could not be loaded.",
            }),
        }),
    ],
};

export const MobileViewport: Story = {
    decorators: [
        applicationConfig({ providers: remoteWidgetProviders() }),
    ],
    parameters: {
        viewport: { defaultViewport: "mobilePortrait" },
    },
};
