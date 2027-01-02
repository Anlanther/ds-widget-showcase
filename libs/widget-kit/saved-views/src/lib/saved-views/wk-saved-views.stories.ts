import type { Meta, StoryObj } from "@storybook/angular-vite";
import { WkSavedViews } from "./wk-saved-views";
import type { WkSavedView } from "./saved-views.models";

interface SavedViewsArgs {
    views: readonly WkSavedView[];
    activeViewId: string | null;
    dirty: boolean;
    canCreate: boolean;
    canUpdate: boolean;
    canDelete: boolean;
    atLimit: boolean;
}

const VIEWS: readonly WkSavedView[] = [
    { id: "view-europe", name: "Europe tech" },
    { id: "view-retail", name: "France retail" },
];

const meta: Meta<SavedViewsArgs> = {
    title: "Widget Kit/Saved Views/Saved Views",
    parameters: {
        docs: {
            description: {
                component: `\`wk-saved-views\` from \`@widget-kit/saved-views\` renders a compact saved-view selector, actions, and confirmation dialogs for widgets.

### When to use

- Use when a widget persists named snapshots of its current view or filter state and needs shared selector, dirty, and bounded-collection behavior.
- Use with a consumer-owned persisted state slice and widget-specific copy.

### When not to use

- Use \`ds-select\` directly for a simple non-persisted choice with no create, dirty, or confirmation flow.
- Use \`@widget-kit/saved-views\` helpers for validation only when no rendered controls are needed.

### How to use

- Pass \`views\`, \`activeViewId\`, \`dirty\`, permission booleans, \`copy\`, \`nameMaxLength\`, \`defaultNamePrefix\`, and \`testIdPrefix\`, then map \`create\`, \`update\`, \`remove\`, and \`activate\` outputs to widget store intents.

### Related

- libs/widget-kit/saved-views/docs/saved-views.md
- apps/widgets/core/data-discovery/core-filter/docs/core-filter.md`,
            },
        },
    },
    component: WkSavedViews,
    args: {
        views: VIEWS,
        activeViewId: "view-europe",
        dirty: false,
        canCreate: true,
        canUpdate: true,
        canDelete: true,
        atLimit: false,
    },
};

export default meta;
type Story = StoryObj<SavedViewsArgs>;

export const Default: Story = {};

export const DirtyActiveView: Story = {
    args: { dirty: true },
};

export const Empty: Story = {
    args: { views: [], activeViewId: null },
};

export const ReadOnly: Story = {
    args: { canCreate: false, canUpdate: false, canDelete: false },
};

export const LimitReached: Story = {
    args: { atLimit: true },
};
