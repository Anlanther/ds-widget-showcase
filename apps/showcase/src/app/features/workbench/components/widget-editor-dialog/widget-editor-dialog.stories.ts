import {
    applicationConfig,
    type Meta,
    type StoryObj,
} from "@storybook/angular-vite";
import type { Provider } from "@angular/core";
import { WidgetCatalog } from "../../../../core/federation/widget-catalog";
import {
    createMockWorkspaceWidget,
    createWidgetCatalogStub,
    widgetEditorSaved,
} from "../../../../../../storybook";
import type { WorkspaceWidget } from "../../models/workbench.model";
import { WidgetEditorDialog } from "./widget-editor-dialog";

interface WidgetEditorDialogStoryArgs {
    open: boolean;
    widget: WorkspaceWidget | undefined;
    workspaceName: string;
}

function widgetEditorProviders(): Provider[] {
    return [
        {
            provide: WidgetCatalog,
            useValue: createWidgetCatalogStub(),
        },
    ];
}

const meta: Meta<WidgetEditorDialogStoryArgs> = {
    title: "Showcase/Workbench/Widget Editor Dialog",
    component: WidgetEditorDialog,
    parameters: {
        docs: {
            story: { inline: false, height: "960px" },
            description: {
                component: `\`app-widget-editor-dialog\` adds or edits a placed widget's name, description, tags, grid size, and frame presentation inside a design system dialog.

### When to use

- Use when a workspace admin adds a widget from the widget menu or edits a placed widget's metadata and size.

### When not to use

- Use \`app-workspace-editor-dialog\` for workspace metadata.

### How to use

- Bind \`open\` two-way, set optional \`widget\` and \`workspaceName\`, and handle \`saved\`. Widget kinds come from \`WidgetCatalog\`.

### Related

- apps/showcase/docs/workspace-widgets.md
- apps/showcase/src/app/features/workbench/components/widget-editor-dialog/widget-editor-dialog.ts`,
            },
        },
    },
    args: {
        open: true,
        widget: undefined,
        workspaceName: "Typical Dashboard",
    },
    render: (args) => ({
        props: { ...args, onSaved: widgetEditorSaved },
        template: `
            <app-widget-editor-dialog
                [open]="open"
                [widget]="widget"
                [workspaceName]="workspaceName"
                (saved)="onSaved($event)"
            />
        `,
    }),
};

export default meta;
type Story = StoryObj<WidgetEditorDialogStoryArgs>;

export const Default: Story = {
    decorators: [applicationConfig({ providers: widgetEditorProviders() })],
};

export const Open: Story = {
    args: { open: true },
    decorators: [applicationConfig({ providers: widgetEditorProviders() })],
};

export const Closed: Story = {
    args: { open: false },
    decorators: [applicationConfig({ providers: widgetEditorProviders() })],
};

export const EditWidget: Story = {
    args: {
        open: true,
        widget: createMockWorkspaceWidget(),
    },
    decorators: [applicationConfig({ providers: widgetEditorProviders() })],
};

export const MobileViewport: Story = {
    decorators: [applicationConfig({ providers: widgetEditorProviders() })],
    parameters: {
        viewport: { defaultViewport: "mobilePortrait" },
    },
};
