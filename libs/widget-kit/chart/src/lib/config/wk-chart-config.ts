import {
    EnvironmentProviders,
    InjectionToken,
    makeEnvironmentProviders,
} from "@angular/core";
import type Highcharts from "highcharts/esm/highcharts";

export interface WkChartConfig {
    /**
     * Highcharts credits configuration.
     * Credits stay enabled by default because no Highcharts license is assumed.
     * Set this to `false` only when the project is covered by a Highcharts license,
     * or pass partial CreditsOptions to customise the credits label.
     */
    readonly credits?: boolean | Highcharts.CreditsOptions;
}

/**
 * Single source for the Highcharts license state.
 * No license is held today, so credits stay enabled.
 * When a Highcharts license is acquired, set this to `true` and rebuild; every
 * WkChart in the host and widget remotes then hides credits without changing
 * individual chart options.
 */
export const WK_CHART_LICENSE_ACTIVE = false;

export const WK_CHART_CONFIG = new InjectionToken<WkChartConfig>(
    "WK_CHART_CONFIG",
    {
        providedIn: "root",
        factory: () => ({ credits: !WK_CHART_LICENSE_ACTIVE }),
    },
);

/**
 * Configures shared chart behaviour for the host and widget remotes.
 * Provide this once in `bootstrap.ts` or `app.config.ts`; when a Highcharts
 * license is acquired, change `credits: false` here instead of editing charts.
 */
export function provideWkChartConfig(
    config: WkChartConfig,
): EnvironmentProviders {
    return makeEnvironmentProviders([
        { provide: WK_CHART_CONFIG, useValue: config },
    ]);
}
