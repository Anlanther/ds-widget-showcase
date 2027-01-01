import { Component, computed, inject, input } from "@angular/core";
import { AgGridAngular } from "ag-grid-angular";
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
import {
    DS_GRID_PAGINATION_PAGE_SIZES,
    DS_GRID_PAGINATION_PANELS,
    dsGridLocaleText,
    dsGridTheme,
    enableGridDevValidations,
    formatGridPaginationNumber,
} from "@widget-kit/grid";
import { CONFIG_GRID_COPY } from "./constants/config-grid.constants";
import {
    CONFIG_GRID_GET_ROW_ID,
    CONFIG_GRID_MODULES,
    CONFIG_GRID_OVERLAY_SELECTOR,
} from "./constants/config-grid.grid.constants";
import { ConfigGridStore } from "./state/config-grid.store";

enableGridDevValidations();

@Component({
    selector: "app-config-grid",
    imports: [
        AgGridAngular,
        DsBadge,
        DsBanner,
        DsBannerAction,
        DsButton,
        DsEmptyState,
        WidgetContent,
    ],
    providers: [ConfigGridStore],
    templateUrl: "./config-grid.html",
    styleUrl: "./config-grid.scss",
    host: {
        "data-test": "config-grid-root",
    },
})
export class ConfigGrid {
    readonly host = input.required<WidgetHostInputs>();

    private readonly identity = widgetHostIdentity(this.host);
    private readonly interop = injectInterop(this.identity);

    protected readonly store = inject(ConfigGridStore);
    protected readonly copy = CONFIG_GRID_COPY;
    protected readonly modules = CONFIG_GRID_MODULES;
    protected readonly gridTheme = dsGridTheme;
    protected readonly getRowId = CONFIG_GRID_GET_ROW_ID;
    protected readonly overlayComponentSelector = CONFIG_GRID_OVERLAY_SELECTOR;
    protected readonly paginationPageSizes = [...DS_GRID_PAGINATION_PAGE_SIZES];
    protected readonly paginationPanels = [...DS_GRID_PAGINATION_PANELS];
    protected readonly paginationNumberFormatter = formatGridPaginationNumber;
    protected readonly gridLocaleText = dsGridLocaleText;
    protected readonly configViews = computed(() => {
        const config = this.store.config();
        return config ? [config] : [];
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
