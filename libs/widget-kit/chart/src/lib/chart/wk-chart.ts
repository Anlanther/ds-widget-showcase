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
    signal,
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
import {
    isWkChartModuleLoaded,
    loadWkChartModules,
    type WkChartModule,
} from "./wk-chart-modules";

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
    private readonly moduleLoading = signal(false, {
        debugName: "wkChart.moduleLoading",
    });
    private readonly moduleError = signal<string | null>(null, {
        debugName: "wkChart.moduleError",
    });
    private readonly moduleVersion = signal(0, {
        debugName: "wkChart.moduleVersion",
    });
    private moduleAttemptKey: string | undefined;
    private chart: Highcharts.Chart | null = null;
    private lastResolvedOptions: WkChartOptions | null = null;
    private resizeObserver: ResizeObserver | undefined;

    readonly options = input.required<WkChartOptions>();
    readonly loading = input<boolean>(false);
    readonly modules = input<readonly WkChartModule[]>([]);
    readonly chartInstance = output<Highcharts.Chart>();

    protected readonly effectiveLoading = computed(
        () => this.loading() || this.moduleLoading(),
        { debugName: "wkChart.effectiveLoading" },
    );
    protected readonly moduleLoadError = this.moduleError.asReadonly();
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
            if (!canvas) {
                return;
            }
            this.moduleVersion();
            const modules = [...new Set(this.modules())];
            this.ensureModules(modules);
            if (
                this.moduleLoading() ||
                this.moduleLoadError() ||
                modules.some((module) => !isWkChartModuleLoaded(module))
            ) {
                return;
            }
            const loading = this.loading();
            if (!this.chart && loading) {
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

    private ensureModules(modules: readonly WkChartModule[]): void {
        const pending = modules.filter(
            (module) => !isWkChartModuleLoaded(module),
        );
        if (pending.length === 0) {
            if (this.moduleLoading()) {
                this.moduleLoading.set(false);
            }
            return;
        }
        const key = pending.join("|");
        if (this.moduleAttemptKey === key) {
            return;
        }
        this.moduleAttemptKey = key;
        this.moduleError.set(null);
        this.moduleLoading.set(true);
        void loadWkChartModules(pending)
            .then(() => {
                this.moduleAttemptKey = undefined;
                this.moduleLoading.set(false);
                this.moduleVersion.update((version) => version + 1);
            })
            .catch((error: unknown) => {
                this.moduleLoading.set(false);
                this.moduleError.set(
                    error instanceof Error
                        ? error.message
                        : "Chart modules could not be loaded.",
                );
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
