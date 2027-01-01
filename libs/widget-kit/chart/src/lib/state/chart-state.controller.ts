import Highcharts from "highcharts/esm/highcharts";
import type {
    WidgetStateService,
    WidgetStateSnapshot,
} from "@shared-state/shared-state";
import {
    buildChartStateSnapshot,
    parseChartStateSnapshot,
    type PersistedChartStatePayload,
} from "./chart-state.payload";

const DEFAULT_DEBOUNCE_MS = 300;

interface PointVisibilityAccess {
    readonly visible?: boolean;
    readonly name?: string;
    readonly category?: string | number;
    readonly options?: { readonly id?: string };
    setVisible?(visible: boolean, redraw?: boolean): void;
}

function seriesVisibilityKey(series: Highcharts.Series, index: number): string {
    const options = series.options as { id?: string; name?: string };
    return options.id ?? options.name ?? String(index);
}

function pointVisibilityKey(point: Highcharts.Point, index: number): string {
    const access = point as PointVisibilityAccess;
    return (
        access.options?.id ??
        access.name ??
        (access.category !== undefined
            ? String(access.category)
            : String(index))
    );
}

export interface ChartStateControllerOptions {
    readonly chart: Highcharts.Chart;
    readonly key: string;
    readonly widgetStateService: WidgetStateService;
    readonly debounceMs?: number;
}

/**
 * Explicit chart state binding for a widget-owned chart.
 * Restores and persists series visibility and x-axis zoom over the generic
 * WidgetStateService without wrapping the WkChart component.
 */
export class ChartStateController {
    private timer: ReturnType<typeof setTimeout> | undefined;
    private pendingPayload: PersistedChartStatePayload | undefined;
    private dirty = false;
    private ready = false;
    private lastQueuedSerialized: string | undefined;
    private lastWrittenSerialized: string | undefined;
    private readonly removeRedraw: () => void;

    private readonly handleRedraw = (): void => {
        if (!this.ready) {
            return;
        }
        const payload = this.capture();
        if (this.queueSave(payload)) {
            this.dirty = true;
        }
    };

    constructor(private readonly options: ChartStateControllerOptions) {
        this.removeRedraw = Highcharts.addEvent(
            options.chart,
            "redraw",
            this.handleRedraw,
        ) as () => void;
    }

    /**
     * Applies a saved chart snapshot after chart creation and establishes the
     * baseline so no immediate save is queued for the restored state.
     */
    restore(snapshot: WidgetStateSnapshot | undefined): void {
        const payload = parseChartStateSnapshot(snapshot);
        if (payload?.seriesVisibility) {
            this.options.chart.series.forEach((series, index) => {
                const key = seriesVisibilityKey(series, index);
                const visible = payload.seriesVisibility?.[key];
                if (
                    typeof visible === "boolean" &&
                    series.visible !== visible
                ) {
                    series.setVisible(visible, false);
                }
            });
        }
        if (payload?.pointVisibility) {
            this.options.chart.series.forEach((series, seriesIndex) => {
                const seriesKey = seriesVisibilityKey(series, seriesIndex);
                series.points.forEach((point, pointIndex) => {
                    const key = `${seriesKey}:${pointVisibilityKey(point, pointIndex)}`;
                    if (payload.pointVisibility?.[key] !== false) {
                        return;
                    }
                    const access = point as PointVisibilityAccess;
                    if (typeof access.setVisible === "function") {
                        access.setVisible(false, false);
                    }
                });
            });
        }
        const axis = this.options.chart.xAxis[0];
        if (payload?.xAxis && axis) {
            axis.setExtremes(payload.xAxis.min, payload.xAxis.max, false);
        }
        if (payload) {
            this.options.chart.redraw(false);
        }
        this.ready = true;
        const baseline = JSON.stringify(this.capture());
        this.lastQueuedSerialized = baseline;
        this.lastWrittenSerialized = baseline;
    }

    /**
     * Captures the current series visibility and user x-axis extremes.
     */
    capture(): PersistedChartStatePayload {
        const chart = this.options.chart;
        const seriesList = chart.series ?? [];
        const seriesVisibility: Record<string, boolean> = {};
        seriesList.forEach((series, index) => {
            seriesVisibility[seriesVisibilityKey(series, index)] =
                series.visible !== false;
        });
        const pointVisibility: Record<string, boolean> = {};
        seriesList.forEach((series, seriesIndex) => {
            const seriesKey = seriesVisibilityKey(series, seriesIndex);
            series.points?.forEach((point, pointIndex) => {
                const access = point as PointVisibilityAccess;
                if (access.visible === false) {
                    pointVisibility[
                        `${seriesKey}:${pointVisibilityKey(point, pointIndex)}`
                    ] = false;
                }
            });
        });
        const axis = chart.xAxis?.[0];
        const extremes = axis?.getExtremes();
        const min = extremes?.userMin;
        const max = extremes?.userMax;
        const xAxis =
            typeof min === "number" &&
            Number.isFinite(min) &&
            typeof max === "number" &&
            Number.isFinite(max)
                ? { min, max }
                : undefined;
        return {
            ...(Object.keys(seriesVisibility).length > 0
                ? { seriesVisibility }
                : {}),
            ...(Object.keys(pointVisibility).length > 0
                ? { pointVisibility }
                : {}),
            ...(xAxis ? { xAxis } : {}),
        };
    }

    /**
     * Writes any pending debounced state immediately.
     */
    flush(): void {
        if (this.pendingPayload) {
            const pending = this.pendingPayload;
            this.pendingPayload = undefined;
            this.writeNow(pending);
            this.dirty = false;
            return;
        }
        if (this.dirty) {
            this.writeNow(this.capture());
            this.dirty = false;
        }
    }

    /**
     * Removes listeners and flushes pending state synchronously before the
     * chart is destroyed.
     */
    dispose(): void {
        this.removeRedraw();
        this.flush();
        this.clearTimer();
        this.pendingPayload = undefined;
        this.dirty = false;
        this.ready = false;
    }

    private queueSave(payload: PersistedChartStatePayload): boolean {
        const serialized = JSON.stringify(payload);
        if (
            serialized === this.lastQueuedSerialized ||
            serialized === this.lastWrittenSerialized
        ) {
            return false;
        }
        this.lastQueuedSerialized = serialized;
        this.pendingPayload = payload;
        this.clearTimer();
        this.timer = setTimeout(() => {
            this.timer = undefined;
            const pending = this.pendingPayload;
            this.pendingPayload = undefined;
            this.dirty = false;
            if (pending) {
                this.writeNow(pending);
            }
        }, this.options.debounceMs ?? DEFAULT_DEBOUNCE_MS);
        return true;
    }

    private writeNow(payload: PersistedChartStatePayload): void {
        const serialized = JSON.stringify(payload);
        this.lastQueuedSerialized = serialized;
        if (serialized === this.lastWrittenSerialized) {
            return;
        }
        this.lastWrittenSerialized = serialized;
        this.options.widgetStateService.update(
            this.options.key,
            buildChartStateSnapshot(payload),
        );
    }

    private clearTimer(): void {
        if (this.timer !== undefined) {
            clearTimeout(this.timer);
            this.timer = undefined;
        }
    }
}
