import { Component, signal } from "@angular/core";
import {
    moduleMetadata,
    type Meta,
    type StoryObj,
} from "@storybook/angular-vite";
import { DsBadge, DsButton, type DsCardIconTone } from "@design-system/ui";
import {
    WidgetFrame,
    WidgetFrameFooter,
    WidgetFrameHeader,
} from "./widget-frame";

@Component({
    selector: "app-widget-frame-collapsible-story",
    imports: [
        WidgetFrame,
        WidgetFrameHeader,
        WidgetFrameFooter,
        DsBadge,
        DsButton,
    ],
    template: `
        <app-widget-frame
            title="Portfolio Exposure"
            subtitle="Collapsible widget frame preview"
            icon="layers"
            iconTone="primary"
            [tags]="['portfolio', 'live']"
            [cols]="4"
            [rows]="4"
            [collapsible]="true"
            [collapsed]="collapsed()"
            (toggleCollapse)="toggle()"
        >
            <ds-badge widgetFrameHeader variant="success" size="sm">
                Live
            </ds-badge>
            <p>
                Press the header toggle to collapse and expand this frame. The
                body stays mounted while collapsed.
            </p>
            <ds-button
                widgetFrameFooter
                variant="secondary"
                size="sm"
                iconStart="refresh"
            >
                Refresh
            </ds-button>
        </app-widget-frame>
    `,
    styles: [
        `
            :host {
                display: block;
                width: 100%;
                max-width: 720px;
                height: 360px;
            }
        `,
    ],
})
export class WidgetFrameCollapsibleStory {
    protected readonly collapsed = signal(false, {
        debugName: "widgetFrameStory.collapsed",
    });

    protected toggle(): void {
        this.collapsed.update((value) => !value);
    }
}

interface WidgetFrameArgs {
    title: string;
    subtitle?: string;
    icon?: string;
    iconTone: DsCardIconTone;
    tags: readonly string[];
    cols?: number;
    rows?: number;
    manageable: boolean;
    collapsible: boolean;
    collapsed: boolean;
    hideHeader: boolean;
    transparentBackground: boolean;
    loading: boolean;
    loadingLabel: string;
    error?: string;
    errorTitle: string;
    showRetry: boolean;
    retryLabel: string;
    showHeaderSlot: boolean;
    showFooter: boolean;
    bodyText: string;
    bodyMinHeight: number;
}

const meta: Meta<WidgetFrameArgs> = {
    title: "Widget Frame/Widget Frame",
    decorators: [
        moduleMetadata({
            imports: [
                WidgetFrame,
                WidgetFrameHeader,
                WidgetFrameFooter,
                DsBadge,
                DsButton,
                WidgetFrameCollapsibleStory,
            ],
        }),
    ],
    args: {
        title: "Portfolio Exposure",
        subtitle: "Net exposure by sector",
        icon: "layers",
        iconTone: "primary",
        tags: ["portfolio", "live"],
        cols: 4,
        rows: 4,
        manageable: false,
        collapsible: true,
        collapsed: false,
        hideHeader: false,
        transparentBackground: false,
        loading: false,
        loadingLabel: "Loading holdings",
        errorTitle: "Exposure could not be loaded",
        showRetry: true,
        retryLabel: "Retry",
        showHeaderSlot: true,
        showFooter: true,
        bodyText:
            "Widget content stretches to the available frame height and scrolls inside the frame when it overflows.",
        bodyMinHeight: 0,
    },
    argTypes: {
        iconTone: {
            control: "select",
            options: [
                "neutral",
                "primary",
                "success",
                "warning",
                "danger",
                "info",
                "outline",
            ],
        },
    },
    render: (args) => ({
        props: {
            ...args,
            onEdit: () => undefined,
            onRemove: () => undefined,
            onRetry: () => undefined,
            onToggleCollapse: () => undefined,
        },
        template: `
            <div style="height: 360px; max-width: 720px;">
                <app-widget-frame
                    [title]="title"
                    [subtitle]="subtitle"
                    [icon]="icon"
                    [iconTone]="iconTone"
                    [tags]="tags"
                    [cols]="cols"
                    [rows]="rows"
                    [manageable]="manageable"
                    [collapsible]="collapsible"
                    [collapsed]="collapsed"
                    [hideHeader]="hideHeader"
                    [transparentBackground]="transparentBackground"
                    [loading]="loading"
                    [loadingLabel]="loadingLabel"
                    [error]="error"
                    [errorTitle]="errorTitle"
                    [showRetry]="showRetry"
                    [retryLabel]="retryLabel"
                    (edit)="onEdit()"
                    (remove)="onRemove()"
                    (retry)="onRetry()"
                    (toggleCollapse)="onToggleCollapse()"
                >
                    @if (showHeaderSlot) {
                        <ds-badge widgetFrameHeader variant="success" size="sm">
                            Live
                        </ds-badge>
                    }
                    <p [style.min-height.px]="bodyMinHeight">{{ bodyText }}</p>
                    @if (showFooter) {
                        <ds-button
                            widgetFrameFooter
                            variant="secondary"
                            size="sm"
                            iconStart="refresh"
                        >
                            Refresh
                        </ds-button>
                    }
                </app-widget-frame>
            </div>
        `,
    }),
};

export default meta;
type Story = StoryObj<WidgetFrameArgs>;

export const Default: Story = {};

export const Collapsed: Story = {
    args: { collapsed: true },
};

export const NonCollapsible: Story = {
    args: { collapsible: false, showHeaderSlot: false },
};

export const Manageable: Story = {
    args: { manageable: true },
};

export const Loading: Story = {
    args: { loading: true, showFooter: false },
};

export const ErrorState: Story = {
    args: {
        error: "The exposure service did not respond within the expected time.",
        showFooter: false,
    },
};

export const LongContent: Story = {
    args: {
        bodyMinHeight: 640,
        bodyText:
            "Long widget content scrolls inside the frame content area while the header and footer stay fixed.",
    },
};

export const LongTitle: Story = {
    args: {
        title: "Cross-currency portfolio exposure with hedged and unhedged positions by sector and region",
        subtitle:
            "A long subtitle that truncates against the header action toggle",
    },
};

export const InteractiveCollapse: Story = {
    render: () => ({
        template: "<app-widget-frame-collapsible-story />",
    }),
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
    args: { hideHeader: true, loading: true, showFooter: false },
};

export const HeaderlessErrorState: Story = {
    args: {
        hideHeader: true,
        error: "The exposure service did not respond within the expected time.",
        showFooter: false,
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
