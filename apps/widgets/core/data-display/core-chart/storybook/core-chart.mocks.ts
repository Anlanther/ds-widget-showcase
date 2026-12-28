import {
    createWidgetStoryHostArgs,
    type WidgetStoryHostArgs,
} from "@workspace/storybook";
import { fn } from "storybook/test";
import CORE_CHART_WIDGET_METADATA from "../src/app/constants/core-chart.metadata";

export const CORE_CHART_STORY_PRESETS = {
    desktop: { frameWidth: 520, frameHeight: 480 },
    compact: { frameWidth: 360, frameHeight: 460 },
    mobile: { frameWidth: 358, frameHeight: 520 },
} as const;

export const CORE_CHART_DIALOG_CONTEXT: Readonly<Record<string, string>> = {
    orderId: "ord-1001",
    reference: "ORD-2026-1001",
    instrumentId: "inst-eq-acme",
    symbol: "ACME",
};

export const coreChartHostAction = fn().mockName("core-chart.host.onAction");

export function createCoreChartStoryArgs(
    overrides: Partial<WidgetStoryHostArgs> = {},
): WidgetStoryHostArgs {
    return createWidgetStoryHostArgs(CORE_CHART_WIDGET_METADATA, overrides);
}
