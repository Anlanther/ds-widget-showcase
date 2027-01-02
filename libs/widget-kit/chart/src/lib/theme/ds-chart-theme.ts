import type { DsDensityTokens, DsThemeTokens } from "@design-system/tokens";
import type Highcharts from "highcharts/esm/highcharts";

export type WkChartOptions = Highcharts.Options;
export type WkChartInstance = Highcharts.Chart;

export interface CreateDsChartThemeOptions {
    /** Disables Highcharts entry and update animations when reduced motion is preferred. */
    readonly reducedMotion?: boolean;
    /**
     * Credits configuration. Defaults to enabled.
     * Set `false` only when a Highcharts license is in place.
     */
    readonly credits?: boolean | Highcharts.CreditsOptions;
}

const CHART_PALETTE_COLOR_KEYS = [
    "primary",
    "accent",
    "info",
    "success",
    "warning",
    "danger",
] as const;

function chartPx(value: string, fallback: number): number {
    const parsed = Number.parseFloat(value);
    return Number.isFinite(parsed) ? parsed : fallback;
}

function resolveCreditsOptions(
    credits: CreateDsChartThemeOptions["credits"],
    base: Highcharts.CreditsOptions,
): Highcharts.CreditsOptions {
    if (credits === false) {
        return { ...base, enabled: false };
    }
    if (credits === undefined || credits === true) {
        return { ...base, enabled: true };
    }
    return { ...base, enabled: true, ...credits };
}

/**
 * Builds a Highcharts v13 palette from active design-system tokens.
 * Light and dark palettes receive the same resolved colours so chart colours
 * follow DsDesignSystemService token and colour scheme updates deterministically
 * instead of relying on system colour preferences.
 */
export function createDsChartPalette(
    tokens: DsThemeTokens,
): Highcharts.PaletteOptions {
    const colors = CHART_PALETTE_COLOR_KEYS.map((key) => tokens.colors[key]);
    const scheme = {
        backgroundColor: tokens.colors.surface,
        neutralColor: tokens.colors.text,
        highlightColor: tokens.colors.primary,
        positiveColor: tokens.colors.success,
        negativeColor: tokens.colors.danger,
        colors,
    };
    return {
        injectCSS: true,
        colors,
        light: scheme,
        dark: scheme,
    };
}

/**
 * Builds a sequential color axis from active design-system tokens for heatmap
 * and other value-scaled series.
 */
export function createDsChartColorAxis(
    tokens: DsThemeTokens,
): Highcharts.ColorAxisOptions {
    return {
        minColor: tokens.colors.primarySubtle,
        maxColor: tokens.colors.accent,
        stops: [
            [0, tokens.colors.primarySubtle],
            [0.45, tokens.colors.primaryBorder],
            [0.75, tokens.colors.primary],
            [1, tokens.colors.accent],
        ],
    };
}

/**
 * Design-system aligned Highcharts theme and common chart rules.
 * Rebuild the theme and call `chart.update()` when tokens, colour scheme, or
 * density change; the WkChart component performs this automatically.
 */
export function createDsChartTheme(
    tokens: DsThemeTokens,
    density: DsDensityTokens,
    options: CreateDsChartThemeOptions = {},
): Highcharts.Options {
    const palette = createDsChartPalette(tokens);
    const spacing1 = chartPx(density.space1, 4);
    const spacing2 = chartPx(density.space2, 6);
    const spacing3 = chartPx(density.space3, 8);
    const spacing4 = chartPx(density.space4, 12);
    const radiusSm = chartPx(tokens.radius.sm, 6);
    const radiusMd = chartPx(tokens.radius.md, 8);
    const fontFamily = tokens.typography.fontFamily;
    const fontWeightRegular = String(tokens.typography.fontWeightRegular);
    const fontWeightMedium = String(tokens.typography.fontWeightMedium);
    const fontWeightSemibold = String(tokens.typography.fontWeightSemibold);
    const animation = options.reducedMotion !== true;

    const axisLabelStyle = {
        color: "var(--ds-color-text-muted)",
        fontFamily,
        fontSize: density.fontSizeXs,
    };
    const axisTitleStyle = {
        color: "var(--ds-color-text-muted)",
        fontFamily,
        fontSize: density.fontSizeSm,
        fontWeight: fontWeightMedium,
    };
    const dataLabelStyle = {
        color: "var(--ds-color-text)",
        fontFamily,
        fontSize: density.fontSizeSm,
        fontWeight: fontWeightMedium,
        textOutline: "none",
    };
    const baseCredits: Highcharts.CreditsOptions = {
        position: {
            align: "right",
            verticalAlign: "bottom",
            x: -spacing2,
            y: -spacing1,
        },
        style: {
            color: "var(--ds-color-text-subtle)",
            fontFamily,
            fontSize: density.fontSizeXs,
        },
    };

    return {
        palette,
        chart: {
            backgroundColor: "transparent",
            animation,
            spacing: [spacing3, spacing4, spacing4, spacing4],
            style: {
                color: "var(--ds-color-text)",
                fontFamily,
                fontSize: density.fontSizeMd,
            },
        },
        title: {
            align: "left",
            margin: spacing4,
            style: {
                color: "var(--ds-color-text)",
                fontFamily,
                fontSize: density.fontSizeLg,
                fontWeight: fontWeightSemibold,
            },
        },
        subtitle: {
            align: "left",
            style: {
                color: "var(--ds-color-text-muted)",
                fontFamily,
                fontSize: density.fontSizeSm,
                fontWeight: fontWeightRegular,
            },
        },
        credits: resolveCreditsOptions(options.credits, baseCredits),
        colorAxis: createDsChartColorAxis(tokens),
        pane: {
            background: {
                backgroundColor: "var(--ds-color-surface-sunken)",
                borderColor: "var(--ds-color-border)",
                borderWidth: 1,
            },
        },
        legend: {
            align: "left",
            verticalAlign: "bottom",
            symbolRadius: Math.round(radiusSm / 2),
            itemMarginBottom: spacing1,
            itemStyle: {
                color: "var(--ds-color-text-muted)",
                fontFamily,
                fontSize: density.fontSizeSm,
                fontWeight: fontWeightMedium,
                textOutline: "none",
            },
            itemHoverStyle: {
                color: "var(--ds-color-text)",
            },
            itemHiddenStyle: {
                color: "var(--ds-color-text-subtle)",
            },
        },
        tooltip: {
            backgroundColor: "var(--ds-color-surface-raised)",
            borderColor: "var(--ds-color-border)",
            borderRadius: radiusMd,
            borderWidth: 1,
            padding: spacing3,
            shadow: false,
            style: {
                color: "var(--ds-color-text)",
                fontFamily,
                fontSize: density.fontSizeSm,
            },
            header: {
                style: {
                    fontSize: density.fontSizeSm,
                },
            },
        },
        xAxis: {
            gridLineWidth: 0,
            lineColor: "var(--ds-color-border)",
            tickColor: "var(--ds-color-border)",
            tickLength: 0,
            labels: {
                style: axisLabelStyle,
            },
            title: {
                style: axisTitleStyle,
            },
        },
        yAxis: {
            gridLineColor: "var(--ds-color-border)",
            gridLineDashStyle: "Dot",
            lineWidth: 0,
            tickLength: 0,
            labels: {
                style: axisLabelStyle,
            },
            title: {
                style: axisTitleStyle,
            },
        },
        plotOptions: {
            series: {
                animation,
                dataLabels: {
                    style: dataLabelStyle,
                },
            },
            line: {
                lineWidth: 2,
            },
            spline: {
                lineWidth: 2,
            },
            area: {
                lineWidth: 2,
                fillOpacity: 0.16,
            },
            areaspline: {
                lineWidth: 2,
                fillOpacity: 0.16,
            },
            column: {
                borderRadius: radiusSm,
                borderWidth: 0,
                groupPadding: 0.12,
                pointPadding: 0.04,
            },
            bar: {
                borderRadius: radiusSm,
                borderWidth: 0,
                groupPadding: 0.12,
                pointPadding: 0.04,
            },
            pie: {
                borderColor: "var(--ds-color-surface)",
                borderWidth: 1,
                dataLabels: {
                    style: dataLabelStyle,
                },
            },
            scatter: {
                marker: {
                    radius: 4,
                    lineWidth: 0,
                },
            },
            bubble: {
                minSize: 8,
                maxSize: 28,
                marker: {
                    lineWidth: 0,
                },
            },
            gauge: {
                dial: {
                    backgroundColor: "var(--ds-color-primary)",
                    borderColor: "var(--ds-color-border)",
                },
                pivot: {
                    backgroundColor: "var(--ds-color-primary)",
                    borderColor: "var(--ds-color-border)",
                },
                dataLabels: {
                    style: dataLabelStyle,
                },
            },
            heatmap: {
                borderRadius: radiusSm,
                borderWidth: 0,
                dataLabels: {
                    enabled: false,
                    style: dataLabelStyle,
                },
            },
        },
        accessibility: {
            enabled: true,
        },
        lang: {
            noData: "No data to display",
        },
        noData: {
            style: {
                color: "var(--ds-color-text-muted)",
                fontFamily,
                fontSize: density.fontSizeMd,
                fontWeight: fontWeightMedium,
            },
        },
        responsive: {
            rules: [
                {
                    condition: {
                        maxWidth: 480,
                    },
                    chartOptions: {
                        chart: {
                            spacing: [spacing2, spacing3, spacing3, spacing3],
                        },
                        legend: {
                            itemStyle: {
                                fontSize: density.fontSizeXs,
                            },
                        },
                        xAxis: {
                            labels: {
                                style: {
                                    fontSize: density.fontSizeXs,
                                },
                            },
                        },
                        yAxis: {
                            labels: {
                                style: {
                                    fontSize: density.fontSizeXs,
                                },
                            },
                        },
                    },
                },
            ],
        },
    };
}
