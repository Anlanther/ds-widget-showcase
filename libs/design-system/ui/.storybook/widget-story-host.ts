import { NgComponentOutlet } from "@angular/common";
import { Component, computed, input, type Type } from "@angular/core";
import type { DsBadgeVariant, DsCardIconTone } from "@design-system/ui";
import type {
    WidgetActionHandler,
    WidgetHostInputs,
    WidgetMetadata,
} from "@shared-state/shared-state";
import type { Meta } from "@storybook/angular-vite";
import { fn } from "storybook/test";

const WIDGET_STORY_ICON_TONES: DsBadgeVariant[] = [
    "neutral",
    "primary",
    "success",
    "warning",
    "danger",
    "info",
    "outline",
];

const DEFAULT_FRAME_WIDTH = 720;
const DEFAULT_FRAME_HEIGHT = 520;

export interface WidgetStoryHostArgs {
    /** Present only so Storybook argTypes can hide the host input control. */
    readonly host?: WidgetHostInputs;
    readonly frameWidth: number;
    readonly frameHeight: number;
    readonly title: string;
    readonly subtitle?: string;
    readonly icon?: string;
    readonly iconTone: DsCardIconTone;
    readonly badge?: string;
    readonly badgeVariant: DsBadgeVariant;
    readonly tags: readonly string[];
    readonly cols: number;
    readonly rows: number;
    readonly manageable: boolean;
    readonly collapsible: boolean;
    readonly collapsed: boolean;
}

export interface WidgetStoryHostInputOptions {
    readonly appId?: string;
    readonly workspaceId?: string;
    readonly widgetId?: string;
    readonly onAction?: WidgetActionHandler;
}

export const widgetStoryArgTypes: NonNullable<
    Meta<WidgetStoryHostArgs>["argTypes"]
> = {
    frameWidth: {
        control: { type: "range", min: 320, max: 1600, step: 10 },
    },
    frameHeight: {
        control: { type: "range", min: 240, max: 1000, step: 10 },
    },
    title: { control: "text" },
    subtitle: { control: "text" },
    icon: { control: "text" },
    iconTone: { control: "select", options: WIDGET_STORY_ICON_TONES },
    badge: { control: "text" },
    badgeVariant: { control: "select", options: WIDGET_STORY_ICON_TONES },
    tags: { control: "object" },
    cols: { control: { type: "number", min: 2, max: 12 } },
    rows: { control: { type: "number", min: 2, max: 12 } },
    manageable: { control: "boolean" },
    collapsible: { control: "boolean" },
    collapsed: { control: "boolean" },
    host: { control: false, table: { disable: true } },
};

export function createWidgetStoryHostArgs(
    metadata: WidgetMetadata,
    overrides: Partial<WidgetStoryHostArgs> = {},
): WidgetStoryHostArgs {
    return {
        frameWidth: DEFAULT_FRAME_WIDTH,
        frameHeight: DEFAULT_FRAME_HEIGHT,
        title: metadata.name,
        subtitle: metadata.description,
        icon: metadata.icon,
        iconTone: metadata.iconTone,
        badge: undefined,
        badgeVariant: "neutral",
        tags: metadata.tags,
        cols: metadata.defaultCols,
        rows: metadata.defaultRows,
        manageable: false,
        collapsible: true,
        collapsed: false,
        ...overrides,
    };
}

export function createWidgetStoryHostInputs(
    metadata: WidgetMetadata,
    args: WidgetStoryHostArgs,
    options: WidgetStoryHostInputOptions = {},
): WidgetHostInputs {
    const actionSpy =
        options.onAction ??
        fn().mockName(`${metadata.type}.host.onAction`);

    return {
        appId: options.appId ?? "storybook",
        workspaceId: options.workspaceId ?? "storybook",
        widgetId: options.widgetId ?? `${metadata.type}-story`,
        title: args.title,
        subtitle: args.subtitle,
        icon: args.icon,
        iconTone: args.iconTone,
        badge: args.badge,
        badgeVariant: args.badgeVariant,
        tags: args.tags,
        cols: args.cols,
        rows: args.rows,
        manageable: args.manageable,
        collapsible: args.collapsible,
        collapsed: args.collapsed,
        onAction: actionSpy,
    };
}

@Component({
    selector: "sb-widget-story-host",
    imports: [NgComponentOutlet],
    template: `
        <div
            class="widget-story-host__frame"
            [style.width.px]="width()"
            [style.height.px]="height()"
        >
            <ng-container
                [ngComponentOutlet]="component()"
                [ngComponentOutletInputs]="inputs()"
            ></ng-container>
        </div>
    `,
    styles: [
        `
            :host {
                display: block;
                max-width: 100%;
            }

            .widget-story-host__frame {
                box-sizing: border-box;
                max-width: 100%;
                min-width: 0;
                min-height: 0;
                overflow: auto;
                resize: both;
                background: var(--ds-color-background);
            }
        `,
    ],
})
export class WidgetStoryHost {
    readonly component = input.required<Type<unknown>>();
    readonly host = input.required<WidgetHostInputs>();
    readonly width = input<number>(DEFAULT_FRAME_WIDTH);
    readonly height = input<number>(DEFAULT_FRAME_HEIGHT);

    protected readonly inputs = computed<Record<string, unknown>>(() => ({
        host: this.host(),
    }));
}
