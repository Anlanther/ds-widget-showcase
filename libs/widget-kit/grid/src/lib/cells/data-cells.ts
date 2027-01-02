import { Component, computed, signal } from "@angular/core";
import type { ICellRendererAngularComp } from "ag-grid-angular";
import type { ICellRendererParams } from "ag-grid-community";
import { DsAvatar, DsIcon } from "@design-system/ui";
import type { DsAvatarTone } from "@design-system/ui";

export interface WkIdentityCellRendererParams<TData = unknown> {
    readonly primary?: (params: ICellRendererParams<TData>) => string;
    readonly secondary?: (
        params: ICellRendererParams<TData>,
    ) => string | undefined;
    readonly avatarName?: (params: ICellRendererParams<TData>) => string;
    readonly icon?: string;
    readonly tone?: DsAvatarTone;
}

@Component({
    selector: "wk-identity-cell",
    imports: [DsAvatar],
    template: `
        <div class="wk-identity-cell">
            <ds-avatar
                size="sm"
                [name]="avatarName()"
                [icon]="icon()"
                [tone]="tone()"
            />
            <div class="wk-identity-cell__text">
                <span class="wk-identity-cell__primary">{{ primary() }}</span>
                @if (secondary()) {
                    <span class="wk-identity-cell__secondary">{{
                        secondary()
                    }}</span>
                }
            </div>
        </div>
    `,
    styles: `
        :host {
            display: flex;
            align-items: center;
            min-width: 0;
            width: 100%;
        }

        .wk-identity-cell {
            display: flex;
            align-items: center;
            gap: var(--ds-space-2);
            min-width: 0;
            width: 100%;
        }

        .wk-identity-cell__text {
            display: flex;
            flex-direction: column;
            min-width: 0;
            line-height: var(--ds-line-height-tight);
        }

        .wk-identity-cell__primary,
        .wk-identity-cell__secondary {
            overflow: hidden;
            text-overflow: ellipsis;
            white-space: nowrap;
        }

        .wk-identity-cell__primary {
            color: var(--ds-color-text);
            font-weight: var(--ds-font-weight-medium);
        }

        .wk-identity-cell__secondary {
            color: var(--ds-color-text-muted);
            font-size: var(--ds-font-size-xs);
        }
    `,
})
export class WkIdentityCellRenderer<TData = unknown>
    implements ICellRendererAngularComp
{
    private readonly primaryState = signal("");
    private readonly secondaryState = signal<string | undefined>(undefined);
    private readonly avatarNameState = signal("");
    private readonly iconState = signal<string | undefined>(undefined);
    private readonly toneState = signal<DsAvatarTone>("primary");

    protected readonly primary = this.primaryState.asReadonly();
    protected readonly secondary = this.secondaryState.asReadonly();
    protected readonly avatarName = this.avatarNameState.asReadonly();
    protected readonly icon = this.iconState.asReadonly();
    protected readonly tone = this.toneState.asReadonly();

    agInit(params: ICellRendererParams<TData>): void {
        this.update(params);
    }

    refresh(params: ICellRendererParams<TData>): boolean {
        this.update(params);
        return true;
    }

    private update(params: ICellRendererParams<TData>): void {
        const rendererParams = params.colDef?.cellRendererParams as
            | WkIdentityCellRendererParams<TData>
            | undefined;
        const primary =
            rendererParams?.primary?.(params) ??
            (params.value === null || params.value === undefined
                ? ""
                : String(params.value));
        const avatarName =
            rendererParams?.avatarName?.(params) ?? primary ?? "";
        this.primaryState.set(primary);
        this.secondaryState.set(rendererParams?.secondary?.(params));
        this.avatarNameState.set(avatarName);
        this.iconState.set(rendererParams?.icon);
        this.toneState.set(rendererParams?.tone ?? "primary");
    }
}

export interface WkSparklineCellRendererParams<TData = unknown> {
    readonly kind?: "bar" | "area";
    readonly values?: (params: ICellRendererParams<TData>) => readonly number[];
}

@Component({
    selector: "wk-sparkline-cell",
    host: {
        "data-test": "wgrid-sparkline",
    },
    template: `
        <svg
            class="wk-sparkline"
            [attr.viewBox]="'0 0 ' + width + ' ' + height"
            preserveAspectRatio="none"
            role="img"
            [attr.aria-label]="ariaLabel()"
        >
            @if (kind() === "bar") {
                @for (bar of bars(); track $index) {
                    <rect
                        [attr.x]="bar.x"
                        [attr.y]="bar.y"
                        [attr.width]="bar.width"
                        [attr.height]="bar.height"
                    />
                }
            } @else {
                <path [attr.d]="areaPath()" class="wk-sparkline__area" />
                <path [attr.d]="linePath()" class="wk-sparkline__line" />
            }
        </svg>
    `,
    styles: `
        :host {
            display: flex;
            align-items: center;
            width: 100%;
            height: 100%;
            min-width: 0;
        }

        .wk-sparkline {
            display: block;
            width: 100%;
            height: 100%;
            min-height: var(--ds-space-5);
            overflow: visible;
        }

        .wk-sparkline rect {
            fill: var(--ds-color-primary);
            opacity: 0.85;
        }

        .wk-sparkline__line {
            fill: none;
            stroke: var(--ds-color-primary);
            stroke-width: 1.5;
            vector-effect: non-scaling-stroke;
        }

        .wk-sparkline__area {
            fill: var(--ds-color-primary-subtle);
            stroke: none;
        }
    `,
})
export class WkSparklineCellRenderer<TData = unknown>
    implements ICellRendererAngularComp
{
    protected readonly width = 100;
    protected readonly height = 28;
    private readonly valuesState = signal<readonly number[]>([]);
    private readonly kindState = signal<"bar" | "area">("area");

    protected readonly kind = this.kindState.asReadonly();
    protected readonly ariaLabel = computed(() => {
        const values = this.valuesState();
        if (values.length === 0) {
            return "No trend data";
        }
        return `Trend from ${this.format(values[0])} to ${this.format(values[values.length - 1])}`;
    });
    protected readonly bars = computed(() => {
        const values = this.valuesState();
        const max = Math.max(...values, 0);
        const min = Math.min(...values, 0);
        const range = max - min || 1;
        const gap = 1;
        const barWidth = Math.max(
            (this.width - gap * (values.length - 1)) / Math.max(values.length, 1),
            0.5,
        );
        return values.map((value, index) => {
            const ratio = (value - min) / range;
            const barHeight = Math.max(ratio * this.height, 0.5);
            return {
                x: index * (barWidth + gap),
                y: this.height - barHeight,
                width: barWidth,
                height: barHeight,
            };
        });
    });
    protected readonly linePath = computed(() => {
        const points = this.points();
        if (points.length === 0) {
            return "";
        }
        return points
            .map(
                (point, index) =>
                    `${index === 0 ? "M" : "L"} ${point.x.toFixed(2)} ${point.y.toFixed(2)}`,
            )
            .join(" ");
    });
    protected readonly areaPath = computed(() => {
        const points = this.points();
        if (points.length === 0) {
            return "";
        }
        const first = points[0];
        const last = points[points.length - 1];
        const line = points
            .map((point) => `L ${point.x.toFixed(2)} ${point.y.toFixed(2)}`)
            .join(" ");
        return `M ${first.x.toFixed(2)} ${this.height} ${line} L ${last.x.toFixed(2)} ${this.height} Z`;
    });

    agInit(params: ICellRendererParams<TData>): void {
        this.update(params);
    }

    refresh(params: ICellRendererParams<TData>): boolean {
        this.update(params);
        return true;
    }

    private update(params: ICellRendererParams<TData>): void {
        const rendererParams = params.colDef?.cellRendererParams as
            | WkSparklineCellRendererParams<TData>
            | undefined;
        this.kindState.set(rendererParams?.kind ?? "area");
        const values =
            rendererParams?.values?.(params) ??
            (Array.isArray(params.value)
                ? (params.value as readonly number[])
                : []);
        this.valuesState.set(
            values.filter((value): value is number => typeof value === "number"),
        );
    }

    private points(): readonly { readonly x: number; readonly y: number }[] {
        const values = this.valuesState();
        if (values.length === 0) {
            return [];
        }
        const max = Math.max(...values);
        const min = Math.min(...values);
        const range = max - min || 1;
        const step = values.length > 1 ? this.width / (values.length - 1) : 0;
        return values.map((value, index) => ({
            x: index * step,
            y: this.height - ((value - min) / range) * this.height,
        }));
    }

    private format(value: number): string {
        return new Intl.NumberFormat(undefined, {
            maximumFractionDigits: 2,
        }).format(value);
    }
}

@Component({
    selector: "wk-rating-cell",
    imports: [DsIcon],
    host: {
        role: "img",
        "[attr.aria-label]": "ariaLabel()",
    },
    template: `
        <span class="wk-rating-cell">
            @for (star of stars(); track $index) {
                <ds-icon
                    name="star-filled"
                    size="sm"
                    [class.wk-rating-cell__star--empty]="!star.filled"
                />
            }
        </span>
    `,
    styles: `
        :host {
            display: inline-flex;
            align-items: center;
        }

        .wk-rating-cell {
            display: inline-flex;
            align-items: center;
            gap: 1px;
            color: var(--ds-color-warning);
        }

        .wk-rating-cell__star--empty {
            opacity: 0.25;
        }
    `,
})
export class WkRatingCellRenderer implements ICellRendererAngularComp {
    private readonly valueState = signal(0);
    private readonly maxState = signal(5);

    protected readonly ariaLabel = computed(
        () => `${this.valueState()} out of ${this.maxState()} stars`,
    );
    protected readonly stars = computed(() => {
        const value = Math.round(this.valueState());
        const max = Math.max(1, this.maxState());
        return Array.from({ length: max }, (_, index) => ({
            index,
            filled: index < value,
        }));
    });

    agInit(params: ICellRendererParams): void {
        this.update(params);
    }

    refresh(params: ICellRendererParams): boolean {
        this.update(params);
        return true;
    }

    private update(params: ICellRendererParams): void {
        const rendererParams = params.colDef?.cellRendererParams as
            | { readonly max?: number }
            | undefined;
        const numeric = Number(params.value);
        this.valueState.set(Number.isFinite(numeric) ? numeric : 0);
        this.maxState.set(rendererParams?.max ?? 5);
    }
}
