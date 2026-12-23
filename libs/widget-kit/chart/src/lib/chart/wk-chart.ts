import Highcharts from "highcharts/esm/highcharts";
import "./chart-modules";
import {
    Component,
    DestroyRef,
    ElementRef,
    afterRenderEffect,
    computed,
    inject,
    input,
    output,
    viewChild,
} from "@angular/core";
import {
    DsDesignSystemService,
    DsMediaQueryService,
    DsSpinner,
} from "@design-system/ui";
import { WK_CHART_CONFIG } from "../config/wk-chart-config";
import { resolveChartOptions } from "../options/resolve-chart-options";
import {
    createDsChartTheme,
    type WkChartOptions,
} from "../theme/ds-chart-theme";

@Component({
    selector: "wk-chart",
    imports: [DsSpinner],
    templateUrl: "./wk-chart.html",
    styleUrl: "./wk-chart.scss",
    host: {
        class: "wk-chart",
        "data-test": "wkchart-root",
    },
})
export class WkChart {
    private readonly designSystem = inject(DsDesignSystemService);
    private readonly mediaQueries = inject(DsMediaQueryService);
    private readonly config = inject(WK_CHART_CONFIG);
    private readonly destroyRef = inject(DestroyRef);
    private readonly canvasRef =
        viewChild<ElementRef<HTMLDivElement>>("canvas");
    private readonly reducedMotion = this.mediaQueries.matches(
        "(prefers-reduced-motion: reduce)",
    );
    private chart: Highcharts.Chart | null = null;
    private lastResolvedOptions: WkChartOptions | null = null;
    private resizeObserver: ResizeObserver | undefined;

    readonly options = input.required<WkChartOptions>();
    readonly loading = input<boolean>(false);
    readonly chartInstance = output<Highcharts.Chart>();

    protected readonly resolvedOptions = computed<WkChartOptions>(() => {
        const tokens = this.designSystem.tokens();
        const density = this.designSystem.density();
        const densityScales = this.designSystem.densityScales();
        const theme = createDsChartTheme(tokens, densityScales[density], {
            reducedMotion: this.reducedMotion(),
            credits: this.config.credits,
        });
        return resolveChartOptions(this.options(), theme);
    });

    constructor() {
        afterRenderEffect(() => {
            const canvas = this.canvasRef()?.nativeElement;
            const loading = this.loading();
            if (!canvas || (!this.chart && loading)) {
                return;
            }
            const options = this.resolvedOptions();
            if (!this.chart) {
                this.createChart(canvas, options);
                return;
            }
            if (options !== this.lastResolvedOptions) {
                this.lastResolvedOptions = options;
                this.chart.update(options, true, true, false);
            }
        });

        this.destroyRef.onDestroy(() => {
            this.resizeObserver?.disconnect();
            this.resizeObserver = undefined;
            this.chart?.destroy();
            this.chart = null;
        });
    }

    private createChart(canvas: HTMLDivElement, options: WkChartOptions): void {
        const chart = Highcharts.chart(canvas, options);
        this.chart = chart;
        this.lastResolvedOptions = options;
        this.chartInstance.emit(chart);
        if (typeof ResizeObserver !== "undefined") {
            this.resizeObserver = new ResizeObserver(() => {
                this.chart?.reflow();
            });
            this.resizeObserver.observe(canvas);
        }
    }
}
