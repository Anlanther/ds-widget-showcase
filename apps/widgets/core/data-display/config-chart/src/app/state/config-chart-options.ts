import type {
    CoreDemoChartAxis,
    CoreDemoChartConfig,
    CoreDemoChartSeries,
} from "@core-demo-service/core-demo-service";
import type { WkChartOptions } from "@widget-kit/chart";

type ChartSeriesOption = NonNullable<WkChartOptions["series"]>[number];

function buildAxis(
    axis: CoreDemoChartAxis | undefined,
    categories: readonly string[] | undefined,
): Record<string, unknown> {
    const built: Record<string, unknown> = {};
    if (categories && categories.length > 0) {
        built["categories"] = [...categories];
    }
    if (axis?.type) {
        built["type"] = axis.type;
    }
    if (axis?.title) {
        built["title"] = { text: axis.title };
    }
    if (axis?.allowDecimals !== undefined) {
        built["allowDecimals"] = axis.allowDecimals;
    }
    if (axis?.valueFormat) {
        built["labels"] = { format: axis.valueFormat };
    }
    return built;
}

function toSeriesOption(series: CoreDemoChartSeries): ChartSeriesOption {
    const built: Record<string, unknown> = {
        id: series.id,
        name: series.name,
        type: series.type,
        data: series.data.map((point) =>
            typeof point === "number" ? point : { ...point },
        ),
    };
    if (series.stack) {
        built["stack"] = series.stack;
    }
    if (series.innerSize) {
        built["innerSize"] = series.innerSize;
    }
    if (series.showInLegend !== undefined) {
        built["showInLegend"] = series.showInLegend;
    }
    return built as ChartSeriesOption;
}

function toTooltipOptions(
    config: CoreDemoChartConfig,
): WkChartOptions["tooltip"] {
    const tooltip = config.tooltip;
    if (!tooltip) {
        return undefined;
    }
    return {
        ...(tooltip.shared !== undefined ? { shared: tooltip.shared } : {}),
        ...(tooltip.valuePrefix
            ? { valuePrefix: tooltip.valuePrefix }
            : {}),
        ...(tooltip.valueSuffix
            ? { valueSuffix: tooltip.valueSuffix }
            : {}),
    } as WkChartOptions["tooltip"];
}

export function buildConfigChartOptions(
    config: CoreDemoChartConfig,
): WkChartOptions {
    const isPie = config.chartType === "pie";
    const categories = config.categories ? [...config.categories] : undefined;
    const xAxis = buildAxis(config.xAxis, categories);
    const yAxis = buildAxis(config.yAxis, undefined);
    const tooltip = toTooltipOptions(config);
    const legendEnabled = config.legend ?? config.series.length > 1;
    const dataLabelsEnabled = config.dataLabels ?? false;
    return {
        chart: { type: config.chartType },
        title: { text: config.title },
        ...(config.subtitle ? { subtitle: { text: config.subtitle } } : {}),
        accessibility: { description: config.description },
        legend: { enabled: legendEnabled },
        ...(tooltip ? { tooltip } : {}),
        plotOptions: {
            series: {
                dataLabels: { enabled: dataLabelsEnabled },
            },
            ...(isPie
                ? {
                      pie: {
                          dataLabels: { enabled: dataLabelsEnabled },
                          showInLegend: config.series.some(
                              (series) => series.showInLegend === true,
                          ),
                      },
                  }
                : {}),
        },
        ...(isPie
            ? {}
            : {
                  xAxis: xAxis as WkChartOptions["xAxis"],
                  yAxis: yAxis as WkChartOptions["yAxis"],
              }),
        series: config.series.map(toSeriesOption),
    };
}
