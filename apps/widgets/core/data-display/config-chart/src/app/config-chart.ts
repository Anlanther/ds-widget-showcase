import { Component, computed, inject, input } from "@angular/core";
import {
    DsBadge,
    DsBanner,
    DsBannerAction,
    DsButton,
    DsEmptyState,
} from "@design-system/ui";
import {
    InteropMessageType,
    injectInterop,
    isConfigEndpointPayload,
} from "@interop/interop";
import { widgetHostIdentity } from "@shared-state/shared-state";
import type { WidgetHostInputs } from "@shared-state/shared-state";
import { WidgetContent } from "@widget-frame/widget-frame";
import { WkChart } from "@widget-kit/chart";
import type { WkChartOptions } from "@widget-kit/chart";
import { CONFIG_CHART_COPY } from "./constants/config-chart.constants";
import { ConfigChartStore } from "./state/config-chart.store";

interface ConfigChartView {
    readonly id: string;
    readonly options: WkChartOptions;
}

@Component({
    selector: "app-config-chart",
    imports: [
        DsBadge,
        DsBanner,
        DsBannerAction,
        DsButton,
        DsEmptyState,
        WidgetContent,
        WkChart,
    ],
    providers: [ConfigChartStore],
    templateUrl: "./config-chart.html",
    styleUrl: "./config-chart.scss",
    host: {
        "data-test": "config-chart-root",
    },
})
export class ConfigChart {
    readonly host = input.required<WidgetHostInputs>();

    private readonly identity = widgetHostIdentity(this.host);
    private readonly interop = injectInterop(this.identity);

    protected readonly store = inject(ConfigChartStore);
    protected readonly copy = CONFIG_CHART_COPY;
    protected readonly chartView = computed<readonly ConfigChartView[]>(() => {
        const config = this.store.config();
        const options = this.store.options();
        return config && options ? [{ id: config.id, options }] : [];
    });

    constructor() {
        this.interop.subscribe(InteropMessageType.ConfigEndpoint, (message) => {
            if (!isConfigEndpointPayload(message.payload)) {
                return;
            }
            this.store.loadEndpoint(message.payload.url);
        });
    }
}
