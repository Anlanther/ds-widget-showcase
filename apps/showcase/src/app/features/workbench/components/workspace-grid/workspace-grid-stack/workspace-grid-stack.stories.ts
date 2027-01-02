import {
    applicationConfig,
    type Meta,
    type StoryObj,
} from "@storybook/angular-vite";
import type { Provider } from "@angular/core";
import {
    createMockWorkspaceWidgetView,
    workbenchStoryProviders,
    workspaceGridStackFrameAction,
    workspaceGridStackReorder,
    workspaceGridStackWidgetAction,
    type WorkbenchStoreStubOptions,
} from "../../../../../../../storybook";
import type { WorkspaceWidgetView } from "../workspace-grid.model";
import { WorkspaceGridStack } from "./workspace-grid-stack";

interface StackStoryArgs {
    appId: string;
    workspaceId: string;
    active: boolean;
    loading: boolean;
    canManageWidgets: boolean;
    views: readonly WorkspaceWidgetView[];
}

function stackProviders(options: {
    readonly workbench?: WorkbenchStoreStubOptions;
} = {}): Provider[] {
    return workbenchStoryProviders(options);
}

const meta: Meta<StackStoryArgs> = {
    title: "Showcase/Workbench/Workspace Grid Stack",
    component: WorkspaceGridStack,
    parameters: {
        docs: {
            description: {
                component: `\`app-workspace-grid-stack\` renders workspace widgets as a compact vertical stack with reorder controls and stack drop previews.

### When to use

- Use inside \`app-workspace-grid\` on compact mobile layouts.

### When not to use

- Use \`app-workspace-grid-canvas\` on non-compact desktop layouts.

### How to use

- Set required \`appId\`, \`workspaceId\`, and \`views\`, plus active, loading, and manage inputs; listen to \`widgetAction\`, \`frameAction\`, and \`reorder\`.

### Related

- apps/showcase/docs/workspace-compact-mobile.md
- apps/showcase/src/app/features/workbench/components/workspace-grid/workspace-grid-stack/workspace-grid-stack.ts`,
            },
        },
    },
    args: {
        appId: "tab-core-dashboard",
        workspaceId: "workspace-typical-dashboard",
        active: true,
        loading: false,
        canManageWidgets: true,
        views: [createMockWorkspaceWidgetView()],
    },
    render: (args) => ({
        props: {
            ...args,
            onWidgetAction: workspaceGridStackWidgetAction,
            onFrameAction: workspaceGridStackFrameAction,
            onReorder: workspaceGridStackReorder,
        },
        template: `
            <div style="height: 560px; width: 100%; overflow: auto; padding: var(--ds-space-4); box-sizing: border-box;">
                <app-workspace-grid-stack
                    [appId]="appId"
                    [workspaceId]="workspaceId"
                    [active]="active"
                    [loading]="loading"
                    [canManageWidgets]="canManageWidgets"
                    [views]="views"
                    (widgetAction)="onWidgetAction($event)"
                    (frameAction)="onFrameAction($event)"
                    (reorder)="onReorder($event)"
                />
            </div>
        `,
    }),
};

export default meta;
type Story = StoryObj<StackStoryArgs>;

export const Default: Story = {
    decorators: [
        applicationConfig({ providers: stackProviders() }),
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
                    layout: { x: 0, y: 3, cols: 4, rows: 3 },
                },
            }),
        ],
    },
    decorators: [
        applicationConfig({ providers: stackProviders() }),
    ],
};

export const ReadOnly: Story = {
    args: { canManageWidgets: false },
    decorators: [
        applicationConfig({ providers: stackProviders() }),
    ],
};

export const MobileViewport: Story = {
    decorators: [
        applicationConfig({ providers: stackProviders() }),
    ],
    parameters: {
        viewport: { defaultViewport: "mobilePortrait" },
    },
};
