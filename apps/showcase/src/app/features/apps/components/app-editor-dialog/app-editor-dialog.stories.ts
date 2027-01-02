import {
    applicationConfig,
    type Meta,
    type StoryObj,
} from "@storybook/angular-vite";
import {
    appCategoriesStoryProviders,
    appEditorSaved,
    createMockAppEditorValue,
    createMockCatalogApp,
} from "../../../../../../storybook";
import type { CatalogApp } from "../../models/catalog-app.model";
import { AppEditorDialog } from "./app-editor-dialog";

interface AppEditorDialogStoryArgs {
    open: boolean;
    app: CatalogApp | undefined;
}

const meta: Meta<AppEditorDialogStoryArgs> = {
    title: "Showcase/Apps/App Editor Dialog",
    component: AppEditorDialog,
    parameters: {
        docs: {
            story: { inline: false, height: "760px" },
            description: {
                component: `\`app-app-editor-dialog\` creates or edits a catalog app with name, description, category, tags, icon, and icon tone validation inside a design system dialog.

### When to use

- Use when an admin creates a new app or edits an existing catalog app entry.

### When not to use

- Use \`app-workspace-editor-dialog\` for workspace metadata and \`app-access-editor-dialog\` for access policies.

### How to use

- Bind \`open\` two-way, pass an existing \`app\` to edit or omit it to create, and handle \`saved\`.
- The category options resolve through \`AppCategoriesStore\`.

### Related

- apps/showcase/docs/app-management.md
- apps/showcase/src/app/features/apps/components/app-editor-dialog/app-editor-dialog.ts`,
            },
        },
    },
    decorators: [
        applicationConfig({ providers: appCategoriesStoryProviders() }),
    ],
    args: {
        open: true,
        app: undefined,
    },
    render: (args) => ({
        props: { ...args, onSaved: appEditorSaved },
        template: `
            <app-app-editor-dialog
                [open]="open"
                [app]="app"
                (saved)="onSaved($event)"
            />
        `,
    }),
};

export default meta;
type Story = StoryObj<AppEditorDialogStoryArgs>;

export const Default: Story = {};

export const Open: Story = {
    args: { open: true },
};

export const Closed: Story = {
    args: { open: false },
};

export const EditApp: Story = {
    args: {
        open: true,
        app: createMockCatalogApp(),
    },
};

export const MobileViewport: Story = {
    args: { open: true, app: createMockCatalogApp() },
    parameters: {
        viewport: { defaultViewport: "mobilePortrait" },
    },
};

export const SavedValue: Story = {
    args: {
        open: true,
        app: createMockCatalogApp(createMockAppEditorValue()),
    },
};
