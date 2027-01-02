import {
    applicationConfig,
    type Meta,
    type StoryObj,
} from "@storybook/angular-vite";
import type { Provider } from "@angular/core";
import {
    createMockWorkspaceWidgetView,
    workbenchStoryProviders,
    workspaceGridCanvasFrameAction,
    workspaceGridCanvasLayoutChange,
    workspaceGridCanvasWidgetAction,
    type RemoteWidgetLoaderStubOptions,
    type WorkbenchStoreStubOptions,
} from "../../../../../../../storybook";
import type { WorkspaceLayoutMode } from "../../../../apps/models/catalog-app.model";
import type { WorkspaceWidgetView } from "../workspace-grid.model";
import { WorkspaceGridCanvas } from "./workspace-grid-canvas";

interface CanvasStoryArgs {
    appId: string;
    workspaceId: string;
    active: boolean;
    loading: boolean;
    layoutMode: WorkspaceLayoutMode;
    canManageWidgets: boolean;
    views: readonly WorkspaceWidgetView[];
}

function canvasProviders(options: {
    readonly workbench?: WorkbenchStoreStubOptions;
    readonly loader?: RemoteWidgetLoaderStubOptions;
} = {}): Provider[] {
    return workbenchStoryProviders(options);
}

const meta: Meta<CanvasStoryArgs> = {
    title: "Showcase/Workbench/Workspace Grid Canvas",
    component: WorkspaceGridCanvas,
    parameters: {
        docs: {
            description: {
                component: `\`app-workspace-grid-canvas\` lays out workspace widgets on the Gridster canvas with dragging, resizing, maximizing, and drop previews for the widget menu.

### When to use

- Use inside \`app-workspace-grid\` on non-compact layouts.

### When not to use

- Use \`app-workspace-grid-stack\` on compact layouts.

### How to use

- Set required \`appId\`, \`workspaceId\`, and \`views\`, plus active, loading, layout, and manage inputs; listen to \`layoutChange\`, \`widgetAction\`, and \`frameAction\`.

### Related

- apps/showcase/docs/workspace-widgets.md
- apps/showcase/src/app/features/workbench/components/workspace-grid/workspace-grid-canvas/workspace-grid-canvas.ts`,
            },
        },
    },
    args: {
        appId: "tab-core-dashboard",
        workspaceId: "workspace-typical-dashboard",
        active: true,
        loading: false,
        layoutMode: "fit",
        canManageWidgets: true,
        views: [createMockWorkspaceWidgetView()],
    },
    render: (args) => ({
        props: {
            ...args,
            onLayoutChange: workspaceGridCanvasLayoutChange,
            onWidgetAction: workspaceGridCanvasWidgetAction,
            onFrameAction: workspaceGridCanvasFrameAction,
        },
        template: `
            <div style="height: 520px; width: 100%; padding: var(--ds-space-4); box-sizing: border-box;">
                <app-workspace-grid-canvas
                    [appId]="appId"
                    [workspaceId]="workspaceId"
                    [active]="active"
                    [loading]="loading"
                    [layoutMode]="layoutMode"
                    [canManageWidgets]="canManageWidgets"
                    [views]="views"
                    (layoutChange)="onLayoutChange($event)"
                    (widgetAction)="onWidgetAction($event)"
                    (frameAction)="onFrameAction($event)"
                />
            </div>
        `,
    }),
};

export default meta;
type Story = StoryObj<CanvasStoryArgs>;

export const Default: Story = {
    decorators: [
        applicationConfig({ providers: canvasProviders() }),
    ],
};

export const MultipleWidgets: Story = {
    args: {
        views: [
            createMockWorkspaceWidgetView(),
            createMockWorkspaceWidgetView({
                widget: {
                    ...createMockWorkspaceWidgetView().widget,
                    type: "core-chart",
                    metadata: {
                        uuid: "widget-instance-2",
                        name: "Core Chart",
                        description: "Highcharts dashboard chart.",
                        tags: ["chart"],
                    },
                    icon: "chart",
                    layout: { x: 4, y: 0, cols: 4, rows: 3 },
                },
            }),
        ],
    },
    decorators: [
        applicationConfig({ providers: canvasProviders() }),
    ],
};

export const ScrollLayout: Story = {
    args: { layoutMode: "scroll" },
    decorators: [
        applicationConfig({ providers: canvasProviders() }),
    ],
};

export const MobileViewport: Story = {
    decorators: [
        applicationConfig({ providers: canvasProviders() }),
    ],
    parameters: {
        viewport: { defaultViewport: "mobilePortrait" },
    },
};
