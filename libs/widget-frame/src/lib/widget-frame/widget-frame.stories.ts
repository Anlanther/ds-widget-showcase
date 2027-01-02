import type { Meta, StoryObj } from "@storybook/angular-vite";
import type { WidgetFrameVariant } from "./widget-frame";
import { WidgetFrame } from "./widget-frame";
import {
    WidgetContent,
    WidgetContentFooter,
    WidgetContentHeader,
} from "./widget-content";

interface WidgetFrameArgs {
    variant: WidgetFrameVariant;
    title: string;
    subtitle: string;
    icon: string;
    badge: string;
    cols: number;
    rows: number;
    manageable: boolean;
    collapsible: boolean;
    collapsed: boolean;
    hideHeader: boolean;
    transparentBackground: boolean;
    movable: boolean;
    maximized: boolean;
    canMaximize: boolean;
    canClose: boolean;
    loading: boolean;
    error: string;
    showRetry: boolean;
    bodyText: string;
    showContentHeader: boolean;
    showContentFooter: boolean;
    showWidgetHeader: boolean;
}

const meta: Meta<WidgetFrameArgs> = {
    title: "Widget Frame/Widget Frame",
    args: {
        variant: "workspace",
        title: "Portfolio Exposure",
        subtitle: "Net exposure by sector",
        icon: "layers",
        badge: "Live",
        cols: 4,
        rows: 4,
        manageable: false,
        collapsible: true,
        collapsed: false,
        hideHeader: false,
        transparentBackground: false,
        movable: false,
        maximized: false,
        canMaximize: false,
        canClose: false,
        loading: false,
        error: "",
        showRetry: true,
        bodyText:
            "Widget content stretches to the available frame height and scrolls inside the frame when it overflows.",
        showContentHeader: false,
        showContentFooter: false,
        showWidgetHeader: false,
    },
    argTypes: {
        variant: {
            control: "select",
            options: ["workspace", "window", "preview"],
        },
    },
    render: (args) => ({
        props: {
            ...args,
            onEdit: () => undefined,
            onRemove: () => undefined,
            onRetry: () => undefined,
            onToggleCollapse: () => undefined,
            onClose: () => undefined,
            onToggleMaximize: () => undefined,
        },
        moduleMetadata: {
            imports: [
                WidgetFrame,
                WidgetContent,
                WidgetContentHeader,
                WidgetContentFooter,
            ],
        },
        template: `
            <div style="height: 360px; max-width: 720px;">
                <app-widget-frame
                    [variant]="variant"
                    [title]="title"
                    [subtitle]="subtitle"
                    [icon]="icon"
                    [badge]="badge"
                    [cols]="cols"
                    [rows]="rows"
                    [manageable]="manageable"
                    [collapsible]="collapsible"
                    [collapsed]="collapsed"
                    [hideHeader]="hideHeader"
                    [transparentBackground]="transparentBackground"
                    [movable]="movable"
                    [maximized]="maximized"
                    [canMaximize]="canMaximize"
                    [canClose]="canClose"
                    [loading]="loading"
                    [error]="error || undefined"
                    [showRetry]="showRetry"
                    [headerTemplate]="showWidgetHeader ? widgetHeader : undefined"
                    (edit)="onEdit()"
                    (remove)="onRemove()"
                    (retry)="onRetry()"
                    (toggleCollapse)="onToggleCollapse()"
                    (close)="onClose()"
                    (toggleMaximize)="onToggleMaximize()"
                >
                    <app-widget-content>
                        @if (showContentHeader) {
                        <span widgetContentHeader>Content header</span>
                        } @if (showContentFooter) {
                        <span widgetContentFooter>Content footer</span>
                        }
                        <p>{{ bodyText }}</p>
                    </app-widget-content>
                </app-widget-frame>
                <ng-template #widgetHeader>
                    <span data-test="wframe-widget-header-demo"
                        >Widget header actions</span
                    >
                </ng-template>
            </div>
        `,
    }),
};

export default meta;
type Story = StoryObj<WidgetFrameArgs>;

export const Default: Story = {};

export const Manageable: Story = {
    args: { manageable: true },
};

export const WorkspaceMaximizable: Story = {
    args: { canMaximize: true },
};

export const WorkspaceMaximized: Story = {
    args: { canMaximize: true, maximized: true },
};

export const HeaderlessMaximized: Story = {
    args: { hideHeader: true, canMaximize: true, maximized: true },
};

export const Collapsed: Story = {
    args: { collapsed: true },
};

export const NonCollapsible: Story = {
    args: { collapsible: false },
};

export const Window: Story = {
    args: {
        variant: "window",
        manageable: false,
        collapsible: false,
        movable: true,
        canMaximize: true,
        canClose: true,
    },
};

export const Preview: Story = {
    args: {
        variant: "preview",
        collapsible: false,
    },
};

export const Loading: Story = {
    args: { loading: true },
};

export const ErrorState: Story = {
    args: {
        error: "The exposure service did not respond within the expected time.",
    },
};

export const ProjectedContentHeaderAndFooter: Story = {
    args: {
        showContentHeader: true,
        showContentFooter: true,
    },
};

export const WidgetHeaderSlot: Story = {
    args: {
        showWidgetHeader: true,
    },
};

export const HeaderlessWidgetHeaderSlot: Story = {
    args: {
        hideHeader: true,
        showWidgetHeader: true,
    },
};

export const CollapsedWidgetHeaderSlot: Story = {
    args: {
        collapsed: true,
        showWidgetHeader: true,
    },
};

export const LongContent: Story = {
    args: {
        bodyText:
            "Long widget content scrolls inside the frame content area while the header stays fixed.",
    },
};

export const LongTitle: Story = {
    args: {
        title: "Cross-currency portfolio exposure with hedged and unhedged positions by sector and region",
        subtitle:
            "A long subtitle that truncates against the header action toggle",
    },
};

export const Headerless: Story = {
    args: { hideHeader: true },
};

export const HeaderlessManageable: Story = {
    args: { hideHeader: true, manageable: true },
};

export const HeaderlessCollapsed: Story = {
    args: { hideHeader: true, collapsed: true },
};

export const Transparent: Story = {
    args: { transparentBackground: true },
};

export const HeaderlessTransparent: Story = {
    args: { hideHeader: true, transparentBackground: true },
};

export const HeaderlessLoading: Story = {
    args: { hideHeader: true, loading: true },
};

export const HeaderlessErrorState: Story = {
    args: {
        hideHeader: true,
        error: "The exposure service did not respond within the expected time.",
    },
};

export const HeaderlessMobile: Story = {
    args: { hideHeader: true },
    parameters: {
        viewport: {
            defaultViewport: "mobilePortrait",
        },
    },
};

export const Mobile: Story = {
    parameters: {
        viewport: {
            defaultViewport: "mobilePortrait",
        },
    },
};
