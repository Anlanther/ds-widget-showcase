import { type Meta, type StoryObj } from "@storybook/angular-vite";
import {
    createMockWorkspaceConfig,
    workspaceEditorSaved,
} from "../../../../../../storybook";
import type { WorkspaceConfig } from "../../models/workbench.model";
import { WorkspaceEditorDialog } from "./workspace-editor-dialog";

interface WorkspaceEditorDialogStoryArgs {
    open: boolean;
    workspace: WorkspaceConfig | undefined;
}

const meta: Meta<WorkspaceEditorDialogStoryArgs> = {
    title: "Showcase/Workbench/Workspace Editor Dialog",
    component: WorkspaceEditorDialog,
    parameters: {
        docs: {
            story: { inline: false, height: "640px" },
            description: {
                component: `\`app-workspace-editor-dialog\` creates or edits a workspace name, description, icon, and optional badge inside a design system dialog.

### When to use

- Use when a workspace admin adds or edits a workspace from the workspace page or sidebar.

### When not to use

- Use \`app-app-editor-dialog\` for app metadata and \`app-widget-editor-dialog\` for widget placement metadata.

### How to use

- Bind \`open\` two-way, pass an existing \`workspace\` to edit or omit it to create, and handle \`saved\`.

### Related

- apps/showcase/docs/workspace-widgets.md
- apps/showcase/src/app/features/workbench/components/workspace-editor-dialog/workspace-editor-dialog.ts`,
            },
        },
    },
    args: {
        open: true,
        workspace: undefined,
    },
    render: (args) => ({
        props: { ...args, onSaved: workspaceEditorSaved },
        template: `
            <app-workspace-editor-dialog
                [open]="open"
                [workspace]="workspace"
                (saved)="onSaved($event)"
            />
        `,
    }),
};

export default meta;
type Story = StoryObj<WorkspaceEditorDialogStoryArgs>;

export const Default: Story = {};

export const Open: Story = {
    args: { open: true },
};

export const Closed: Story = {
    args: { open: false },
};

export const EditWorkspace: Story = {
    args: { open: true, workspace: createMockWorkspaceConfig() },
};

export const MobileViewport: Story = {
    parameters: {
        viewport: { defaultViewport: "mobilePortrait" },
    },
};
