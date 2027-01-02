import type { ChartDemoPointSelection } from "../models/chart-demo.model";

interface PointClickContext {
    readonly name?: string;
    readonly category?: string | number;
    readonly y?: number;
    readonly value?: number;
    readonly z?: number;
    readonly series?: { readonly name?: string; readonly type?: string };
}

function pointValue(point: PointClickContext): number {
    const raw =
        point.series?.type === "heatmap"
            ? (point.value ?? point.y ?? point.z)
            : (point.y ?? point.value ?? point.z);
    return typeof raw === "number" && Number.isFinite(raw) ? raw : 0;
}

function pointName(point: PointClickContext): string {
    if (point.name !== undefined && point.name.length > 0) {
        return point.name;
    }
    if (point.category !== undefined) {
        return String(point.category);
    }
    return "";
}

export function seriesInteraction(
    callback?: (selection: ChartDemoPointSelection) => void,
): Record<string, unknown> {
    if (!callback) {
        return {};
    }
    return {
        cursor: "pointer",
        point: {
            events: {
                click: function (this: PointClickContext): void {
                    callback({
                        seriesName: this.series?.name ?? "",
                        pointName: pointName(this),
                        value: pointValue(this),
                    });
                },
            },
        },
    };
}
