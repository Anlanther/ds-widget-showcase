import { type Meta, type StoryObj } from "@storybook/angular-vite";
import {
    createMockWorkspaceConfig,
    workspaceDeleteDialogConfirmed,
    workspaceDeleteDialogDismiss,
} from "../../../../../../storybook";
import type { WorkspaceConfig } from "../../models/workbench.model";
import { WorkspaceDeleteDialog } from "./workspace-delete-dialog";

interface DeleteDialogStoryArgs {
    workspace: WorkspaceConfig | undefined;
}

const meta: Meta<DeleteDialogStoryArgs> = {
    title: "Showcase/Workbench/Workspace Delete Dialog",
    component: WorkspaceDeleteDialog,
    parameters: {
        docs: {
            story: { inline: false, height: "400px" },
            description: {
                component: `\`app-workspace-delete-dialog\` confirms deleting a workspace and warns that its widget placements and saved widget state are removed.

### When to use

- Use when a workspace admin deletes a workspace from the workspace page.

### When not to use

- Use \`app-app-editor-dialog\` app deletion flow for deleting an app.

### How to use

- Set \`workspace\`; \`undefined\` keeps the dialog closed. Listen to \`dismiss\` and \`confirmed\`.

### Related

- apps/showcase/docs/workspace-widgets.md
- apps/showcase/src/app/features/workbench/components/workspace-delete-dialog/workspace-delete-dialog.ts`,
            },
        },
    },
    args: { workspace: createMockWorkspaceConfig() },
    render: (args) => ({
        props: {
            ...args,
            onDismiss: workspaceDeleteDialogDismiss,
            onConfirmed: workspaceDeleteDialogConfirmed,
        },
        template: `
            <app-workspace-delete-dialog
                [workspace]="workspace"
                (dismiss)="onDismiss()"
                (confirmed)="onConfirmed()"
            />
        `,
    }),
};

export default meta;
type Story = StoryObj<DeleteDialogStoryArgs>;

export const Default: Story = {};

export const Open: Story = {
    args: { workspace: createMockWorkspaceConfig() },
};

export const Closed: Story = {
    args: { workspace: undefined },
};

export const MobileViewport: Story = {
    parameters: {
        viewport: { defaultViewport: "mobilePortrait" },
    },
};
