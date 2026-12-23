import { DateService } from "@date-service/date-service";
import type { FormatOptions } from "@date-service/date-service";
import type Highcharts from "highcharts/esm/highcharts";

/**
 * Builds a Highcharts axis label formatter backed by DateService.
 * Use it on every datetime axis so axis labels follow workspace date rules
 * instead of Highcharts' native date formatting.
 */
export function createDsChartDateTimeLabelFormatter(
    format = "dd MMM",
    options: FormatOptions = {},
): (this: Highcharts.AxisLabelsFormatterContextObject) => string {
    return function (this: Highcharts.AxisLabelsFormatterContextObject): string {
        const value = this.value;
        if (typeof value !== "number" && typeof value !== "string") {
            return "";
        }
        return DateService.format(value, format, options);
    };
}
