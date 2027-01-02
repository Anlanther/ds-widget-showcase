import {
    applicationConfig,
    type Meta,
    type StoryObj,
} from "@storybook/angular-vite";
import {
    appCategoriesStoryProviders,
    appCardAccessRequested,
    appCardEditRequested,
    appCardFavouriteToggle,
    appCardOpen,
    appCardRemoveRequested,
    createMockAppCardItem,
} from "../../../../../../storybook";
import { AppCard } from "./app-card";
import type { AppCardItem } from "../../models/app-card.model";

interface AppCardStoryArgs {
    app: AppCardItem;
    favourite: boolean;
    editable: boolean;
    removable: boolean;
    accessEditable: boolean;
}

const meta: Meta<AppCardStoryArgs> = {
    title: "Showcase/Apps/App Card",
    component: AppCard,
    parameters: {
        docs: {
            description: {
                component: `\`app-app-card\` is the host app tile shown in the app directory, my apps, and suggestions, combining the design system card, category accent, access states, tags, and app actions.

### When to use

- Use when rendering an app entry in the app directory, favourites, or suggestions.

### When not to use

- Use \`ds-card\` directly for generic content containers that do not represent a catalog app.
- Use \`ds-list-item\` for compact non-card rows.

### How to use

- Set \`app\` and optionally \`favourite\`, \`editable\`, \`removable\`, and \`accessEditable\`; listen to \`open\`, \`favouriteToggle\`, \`editRequested\`, \`removeRequested\`, and \`accessRequested\`.
- Locked and read-only states come from the \`app\` item, and the category accent resolves through \`AppCategoriesStore\`.

### Related

- apps/showcase/docs/apps-directory.md
- apps/showcase/src/app/features/apps/components/app-card/app-card.ts`,
            },
        },
    },
    decorators: [
        applicationConfig({ providers: appCategoriesStoryProviders() }),
    ],
    args: {
        app: createMockAppCardItem(),
        favourite: false,
        editable: false,
        removable: false,
        accessEditable: false,
    },
    render: (args) => ({
        props: {
            ...args,
            onOpen: appCardOpen,
            onFavouriteToggle: appCardFavouriteToggle,
            onEditRequested: appCardEditRequested,
            onRemoveRequested: appCardRemoveRequested,
            onAccessRequested: appCardAccessRequested,
        },
        template: `
            <div style="padding: var(--ds-space-6); max-width: 340px;">
                <app-app-card
                    [app]="app"
                    [favourite]="favourite"
                    [editable]="editable"
                    [removable]="removable"
                    [accessEditable]="accessEditable"
                    (open)="onOpen()"
                    (favouriteToggle)="onFavouriteToggle()"
                    (editRequested)="onEditRequested()"
                    (removeRequested)="onRemoveRequested()"
                    (accessRequested)="onAccessRequested()"
                />
            </div>
        `,
    }),
};

export default meta;
type Story = StoryObj<AppCardStoryArgs>;

export const Default: Story = {};

export const Favourite: Story = {
    args: { favourite: true },
};

export const AdminActions: Story = {
    args: {
        favourite: true,
        editable: true,
        removable: true,
        accessEditable: true,
    },
};

export const Locked: Story = {
    args: {
        app: createMockAppCardItem({
            locked: true,
            lockReason: "Your workspace role cannot open this app.",
        }),
    },
};

export const ReadOnly: Story = {
    args: {
        app: createMockAppCardItem({
            readOnly: true,
            readOnlyReason: "This app is read-only for your session.",
        }),
    },
};

export const Suggestion: Story = {
    args: {
        app: createMockAppCardItem({
            reason: "You might also like",
            tags: ["core", "dashboard"],
        }),
    },
};

export const MobileViewport: Story = {
    args: { favourite: true },
    parameters: {
        viewport: { defaultViewport: "mobilePortrait" },
    },
};
