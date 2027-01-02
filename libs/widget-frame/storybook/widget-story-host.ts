import { NgComponentOutlet } from "@angular/common";
import { Component, computed, inject, input, type Type } from "@angular/core";
import type { DsBadgeVariant, DsCardIconTone } from "@design-system/ui";
import {
    DEFAULT_WIDGET_FRAME_CONFIG,
    type WidgetActionHandler,
    type WidgetFeatureAccess,
    type WidgetHostInputs,
    type WidgetMetadata,
} from "@shared-state/shared-state";
import type { Meta } from "@storybook/angular-vite";
import { fn } from "storybook/test";
import {
    WidgetFrame,
    WidgetHeaderSlotService,
    type WidgetFrameVariant,
} from "../src/index";

const WIDGET_STORY_ICON_TONES: DsBadgeVariant[] = [
    "neutral",
    "primary",
    "success",
    "warning",
    "danger",
    "info",
    "outline",
];

const WIDGET_STORY_VARIANTS: WidgetFrameVariant[] = [
    "workspace",
    "window",
    "preview",
];

const DEFAULT_FRAME_WIDTH = 720;
const DEFAULT_FRAME_HEIGHT = 520;

export interface WidgetStoryHostArgs {
    /** Present only so Storybook argTypes can hide the host input control. */
    readonly host?: WidgetHostInputs;
    readonly frameWidth: number;
    readonly frameHeight: number;
    readonly variant: WidgetFrameVariant;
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
    readonly hideHeader: boolean;
    readonly transparentBackground: boolean;
    readonly movable: boolean;
    readonly maximized: boolean;
    readonly canMaximize: boolean;
    readonly canClose: boolean;
    readonly loading: boolean;
    readonly error?: string;
    readonly showRetry: boolean;
    readonly onRetry?: () => void;
    readonly dialogContext?: Readonly<Record<string, string>>;
    readonly readOnly?: boolean;
    readonly features?: Readonly<Record<string, WidgetFeatureAccess>>;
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
    variant: { control: "select", options: WIDGET_STORY_VARIANTS },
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
    hideHeader: { control: "boolean" },
    transparentBackground: { control: "boolean" },
    movable: { control: "boolean" },
    maximized: { control: "boolean" },
    canMaximize: { control: "boolean" },
    canClose: { control: "boolean" },
    loading: { control: "boolean" },
    error: { control: "text" },
    showRetry: { control: "boolean" },
    onRetry: { control: false, table: { disable: true } },
    dialogContext: { control: "object" },
    readOnly: { control: "boolean" },
    features: { control: "object" },
    host: { control: false, table: { disable: true } },
};

export function createWidgetStoryHostArgs(
    metadata: WidgetMetadata,
    overrides: Partial<WidgetStoryHostArgs> = {},
): WidgetStoryHostArgs {
    const frameConfig = {
        ...DEFAULT_WIDGET_FRAME_CONFIG,
        ...metadata.frame,
    };
    return {
        frameWidth: DEFAULT_FRAME_WIDTH,
        frameHeight: DEFAULT_FRAME_HEIGHT,
        variant: "workspace",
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
        hideHeader: frameConfig.hideHeader,
        transparentBackground: frameConfig.transparentBackground,
        movable: false,
        maximized: false,
        canMaximize: false,
        canClose: false,
        loading: false,
        error: undefined,
        showRetry: true,
        dialogContext: undefined,
        readOnly: false,
        features: undefined,
        ...overrides,
    };
}

export function createWidgetStoryHostInputs(
    metadata: WidgetMetadata,
    args: WidgetStoryHostArgs,
    options: WidgetStoryHostInputOptions = {},
): WidgetHostInputs {
    const actionSpy =
        options.onAction ?? fn().mockName(`${metadata.type}.host.onAction`);

    return {
        appId: options.appId ?? "storybook",
        workspaceId: options.workspaceId ?? "storybook",
        widgetId: options.widgetId ?? `${metadata.type}-story`,
        onAction: actionSpy,
        readOnly: args.readOnly ?? false,
        ...(args.features ? { features: args.features } : {}),
        ...(args.dialogContext
            ? { dialog: { context: args.dialogContext } }
            : {}),
    };
}

@Component({
    selector: "sb-widget-story-host",
    imports: [NgComponentOutlet, WidgetFrame],
    template: `
        <div
            class="widget-story-host__frame"
            [style.width.px]="width()"
            [style.height.px]="height()"
        >
            <app-widget-frame
                data-test="wframe-root"
                [variant]="frame().variant"
                [title]="frame().title"
                [subtitle]="frame().subtitle"
                [icon]="frame().icon"
                [iconTone]="frame().iconTone"
                [badge]="frame().badge"
                [badgeVariant]="frame().badgeVariant"
                [tags]="frame().tags"
                [cols]="frame().cols"
                [rows]="frame().rows"
                [manageable]="frame().manageable"
                [collapsible]="frame().collapsible"
                [collapsed]="frame().collapsed"
                [hideHeader]="frame().hideHeader"
                [transparentBackground]="frame().transparentBackground"
                [movable]="frame().movable"
                [maximized]="frame().maximized"
                [canMaximize]="frame().canMaximize"
                [canClose]="frame().canClose"
                [loading]="frame().loading"
                [error]="frame().error || undefined"
                [showRetry]="frame().showRetry"
                [headerTemplate]="headerTemplate()"
                (retry)="onFrameRetry()"
            >
                <ng-container
                    [ngComponentOutlet]="component()"
                    [ngComponentOutletInputs]="inputs()"
                ></ng-container>
            </app-widget-frame>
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
                overflow: hidden;
                resize: both;
                background: var(--ds-color-background);
            }

            .widget-story-host__frame app-widget-frame {
                display: block;
                width: 100%;
                height: 100%;
                min-width: 0;
                min-height: 0;
            }
        `,
    ],
})
export class WidgetStoryHost {
    private readonly headerSlots = inject(WidgetHeaderSlotService);

    readonly component = input.required<Type<unknown>>();
    readonly host = input.required<WidgetHostInputs>();
    readonly frame = input.required<WidgetStoryHostArgs>();
    readonly width = input<number>(DEFAULT_FRAME_WIDTH);
    readonly height = input<number>(DEFAULT_FRAME_HEIGHT);

    protected readonly inputs = computed<Record<string, unknown>>(() => ({
        host: this.host(),
    }));
    protected readonly headerTemplate = computed(() => {
        const host = this.host();
        return this.headerSlots.template({
            appId: host.appId,
            workspaceId: host.workspaceId,
            widgetId: host.widgetId,
        });
    });

    protected onFrameRetry(): void {
        this.frame().onRetry?.();
    }
}
