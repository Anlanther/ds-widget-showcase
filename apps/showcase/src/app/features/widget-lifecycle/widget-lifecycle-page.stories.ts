import {
    applicationConfig,
    type Meta,
    type StoryObj,
} from "@storybook/angular-vite";
import type { Provider } from "@angular/core";
import {
    createMockWidgetLifecycleReport,
    widgetLifecycleStoryProviders,
    type WidgetLifecycleStoreStubOptions,
} from "../../../../storybook";
import { WidgetLifecyclePage } from "./widget-lifecycle-page";

function lifecyclePageProviders(
    options: WidgetLifecycleStoreStubOptions = {},
): Provider[] {
    return widgetLifecycleStoryProviders(options);
}

const meta: Meta<Record<string, never>> = {
    title: "Showcase/Widget Lifecycle/Page",
    component: WidgetLifecyclePage,
    parameters: {
        docs: {
            description: {
                component: `\`app-widget-lifecycle-page\` renders the widget lifecycle report with metrics, filters, an inventory list, and per-widget adoption, ownership, retirement, consolidation, and usage detail.

### When to use

- Use on the admin-only Lifecycle route to review widget inventory, lifecycle state, and retirement readiness.

### When not to use

- Use \`app-widget-lifecycle-inventory\` or \`app-widget-lifecycle-detail\` directly inside another host composition.

### How to use

- Renders from \`WidgetLifecycleStore\` and keeps filter and selection state locally; it has no inputs or outputs.

### Related

- configuration/docs/widget-lifecycle.md
- apps/showcase/src/app/features/widget-lifecycle/widget-lifecycle-page.ts`,
            },
        },
    },
    render: () => ({
        template: `<app-widget-lifecycle-page />`,
    }),
};

export default meta;
type Story = StoryObj<Record<string, never>>;

export const Default: Story = {
    decorators: [applicationConfig({ providers: lifecyclePageProviders() })],
};

export const Loading: Story = {
    decorators: [
        applicationConfig({
            providers: lifecyclePageProviders({ loading: true }),
        }),
    ],
};

export const LoadError: Story = {
    decorators: [
        applicationConfig({
            providers: lifecyclePageProviders({
                error: "The widget lifecycle report could not be loaded.",
            }),
        }),
    ],
};

export const Empty: Story = {
    decorators: [
        applicationConfig({
            providers: lifecyclePageProviders({
                report: createMockWidgetLifecycleReport({
                    widgets: [],
                    summary: {
                        total: 0,
                        active: 0,
                        experimental: 0,
                        deprecated: 0,
                        retired: 0,
                        available: 0,
                        unreleased: 0,
                        withUsage: 0,
                        savedPlacements: 0,
                    },
                }),
            }),
        }),
    ],
};

export const PreviewEnvironment: Story = {
    decorators: [
        applicationConfig({
            providers: lifecyclePageProviders({ environment: "preview" }),
        }),
    ],
};

export const MobileViewport: Story = {
    decorators: [applicationConfig({ providers: lifecyclePageProviders() })],
    parameters: {
        viewport: { defaultViewport: "mobilePortrait" },
    },
};
