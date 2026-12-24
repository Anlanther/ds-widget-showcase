import {
    Component,
    computed,
    inject,
    input,
    resource,
    signal,
} from "@angular/core";
import { DsButton, DsCard, DsEmptyState } from "@design-system/ui";
import { DsInline } from "@design-system/layout";
import {
    InteropMessageType,
    injectInterop,
    isResearchInstrumentSelectedPayload,
} from "@interop/interop";
import { PortfolioService } from "@portfolio-service/portfolio-service";
import type { PortfolioExposure as PortfolioExposureRecord } from "@portfolio-service/portfolio-service";
import { widgetHostIdentity } from "@shared-state/shared-state";
import type { WidgetHostInputs } from "@shared-state/shared-state";
import { WidgetFrame } from "@widget-frame/widget-frame";
import { firstValueFrom } from "rxjs";
import { PORTFOLIO_EXPOSURE_NO_SELECTION_MESSAGE } from "./constants/portfolio-exposure.constants";

@Component({
    selector: "app-portfolio-exposure",
    imports: [DsButton, DsCard, DsEmptyState, DsInline, WidgetFrame],
    templateUrl: "./portfolio-exposure.html",
    styleUrl: "./portfolio-exposure.scss",
    host: {
        "data-test": "pfexpo-root",
    },
})
export class PortfolioExposure {
    readonly host = input.required<WidgetHostInputs>();

    private readonly identity = widgetHostIdentity(this.host);
    private readonly interop = injectInterop(this.identity);
    private readonly portfolios = inject(PortfolioService);

    protected readonly noSelectionMessage =
        PORTFOLIO_EXPOSURE_NO_SELECTION_MESSAGE;
    protected readonly selectedInstrumentId = signal<string | null>(null, {
        debugName: "portfolioExposure.selectedInstrumentId",
    });
    protected readonly exposureResource = resource({
        params: () => this.selectedInstrumentId(),
        loader: ({ params }) =>
            params
                ? firstValueFrom(this.portfolios.getExposure(params))
                : Promise.resolve(undefined),
        debugName: "portfolioExposure.exposure",
    });
    protected readonly exposure = computed<PortfolioExposureRecord | undefined>(
        () => this.exposureResource.value() ?? undefined,
        { debugName: "portfolioExposure.exposure" },
    );
    protected readonly errorMessage = computed(() => {
        const error = this.exposureResource.error();
        if (!error) {
            return null;
        }
        return error instanceof Error
            ? error.message
            : "The portfolio exposure could not be loaded.";
    });

    constructor() {
        this.interop.subscribe(
            InteropMessageType.ResearchInstrumentSelected,
            (message) => {
                if (!isResearchInstrumentSelectedPayload(message.payload)) {
                    return;
                }
                this.selectedInstrumentId.set(message.payload.instrumentId);
            },
        );
    }

    protected reload(): void {
        this.exposureResource.reload();
    }

    protected requestEdit(): void {
        this.host().onAction({ type: "edit" });
    }

    protected requestRemove(): void {
        this.host().onAction({ type: "remove" });
    }
}
