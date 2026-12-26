import {
    Component,
    computed,
    inject,
    input,
    resource,
    signal,
} from "@angular/core";
import { DsButton, DsEmptyState } from "@design-system/ui";
import { DsInput } from "@design-system/forms";
import { InstrumentService } from "@instrument-service/instrument-service";
import type { Instrument } from "@instrument-service/instrument-service";
import {
    InteropMessageType,
    createInteropMessage,
    injectInterop,
    isResearchInstrumentSelectedPayload,
} from "@interop/interop";
import type { ResearchInstrumentSelectedPayload } from "@interop/interop";
import { widgetHostIdentity } from "@shared-state/shared-state";
import type { WidgetHostInputs } from "@shared-state/shared-state";
import { WidgetFrame } from "@widget-frame/widget-frame";
import { firstValueFrom } from "rxjs";
import { SECURITY_SEARCH_PAYLOAD_SCHEME } from "./constants/security-search.constants";

@Component({
    selector: "app-security-search",
    imports: [DsButton, DsEmptyState, DsInput, WidgetFrame],
    templateUrl: "./security-search.html",
    styleUrl: "./security-search.scss",
    host: {
        "data-test": "secsearch-root",
    },
})
export class SecuritySearch {
    readonly host = input.required<WidgetHostInputs>();

    private readonly identity = widgetHostIdentity(this.host);
    private readonly interop = injectInterop(this.identity);
    private readonly instrumentService = inject(InstrumentService);

    protected readonly query = signal("", {
        debugName: "securitySearch.query",
    });
    protected readonly selectedInstrumentId = signal<string | null>(null, {
        debugName: "securitySearch.selectedInstrumentId",
    });
    protected readonly instrumentsResource = resource({
        loader: () =>
            firstValueFrom(
                this.instrumentService.listInstruments({ status: "active" }),
            ),
        debugName: "securitySearch.instruments",
    });
    protected readonly instruments = computed(
        () => this.instrumentsResource.value() ?? [],
        { debugName: "securitySearch.instruments" },
    );
    protected readonly filteredInstruments = computed<readonly Instrument[]>(
        () => {
            const term = this.query().trim().toLowerCase();
            return this.instruments().filter((instrument) => {
                if (!term) {
                    return true;
                }
                return [
                    instrument.id,
                    instrument.symbol,
                    instrument.name,
                    instrument.isin ?? "",
                    instrument.sector ?? "",
                    instrument.exchange,
                ].some((value) => value.toLowerCase().includes(term));
            });
        },
        { debugName: "securitySearch.filteredInstruments" },
    );
    protected readonly selectedInstrument = computed(
        () =>
            this.instruments().find(
                (instrument) => instrument.id === this.selectedInstrumentId(),
            ) ?? null,
        { debugName: "securitySearch.selectedInstrument" },
    );
    protected readonly selectionSummary = computed(() => {
        const selected = this.selectedInstrument();
        return selected
            ? `Selected ${selected.name} (${selected.symbol})`
            : "No instrument selected yet.";
    });
    protected readonly errorMessage = computed(() => {
        const error = this.instrumentsResource.error();
        if (!error) {
            return null;
        }
        return error instanceof Error
            ? error.message
            : "Mock securities could not be loaded.";
    });

    protected select(instrument: Instrument): void {
        const payload: ResearchInstrumentSelectedPayload = {
            scheme: SECURITY_SEARCH_PAYLOAD_SCHEME,
            instrumentId: instrument.id,
        };
        if (!isResearchInstrumentSelectedPayload(payload)) {
            return;
        }
        this.selectedInstrumentId.set(instrument.id);
        this.interop.publish(
            createInteropMessage(
                InteropMessageType.ResearchInstrumentSelected,
                payload,
            ),
        );
    }

    protected reload(): void {
        this.instrumentsResource.reload();
    }

    protected requestEdit(): void {
        this.host().onAction({ type: "edit" });
    }

    protected requestRemove(): void {
        this.host().onAction({ type: "remove" });
    }

    protected requestToggleCollapse(): void {
        this.host().onAction({ type: "toggle-collapse" });
    }
}
