import { HttpClient } from "@angular/common/http";
import { Service, computed, inject, signal } from "@angular/core";
import type { Observable } from "rxjs";
import type {
    Instrument,
    InstrumentQuery,
    InstrumentQuote,
} from "./instrument-service.types";
import { mockResponse } from "./internal/mock-response";
import {
    createMockInstruments,
    createMockQuotes,
} from "./internal/mock-instruments";

function filterInstruments(
    instruments: readonly Instrument[],
    query: InstrumentQuery,
): readonly Instrument[] {
    const term = query.search?.trim().toLowerCase() ?? "";

    return instruments
        .filter((instrument) => {
            if (query.type && instrument.type !== query.type) {
                return false;
            }
            if (
                query.assetClass &&
                instrument.assetClass !== query.assetClass
            ) {
                return false;
            }
            if (query.currency && instrument.currency !== query.currency) {
                return false;
            }
            if (query.exchange && instrument.exchange !== query.exchange) {
                return false;
            }
            if (query.status && instrument.status !== query.status) {
                return false;
            }
            if (!term) {
                return true;
            }
            return [
                instrument.symbol,
                instrument.name,
                instrument.isin ?? "",
                instrument.sector ?? "",
                instrument.exchange,
            ].some((value) => value.toLowerCase().includes(term));
        })
        .map((instrument) => ({ ...instrument }));
}

/**
 * Mock instrument reference and market data service for widgets.
 * Methods return cold Observables that emit local fixture data until HTTP endpoints are wired.
 */
@Service()
export class InstrumentService {
    /**
     * Reserved for the future HTTP transport.
     * Injected optionally so widgets can consume the mock service without providing HttpClient.
     */
    protected readonly http = inject(HttpClient, { optional: true });

    private readonly instrumentsState = signal<readonly Instrument[]>(
        createMockInstruments(),
    );
    private readonly quotesState =
        signal<readonly InstrumentQuote[]>(createMockQuotes());

    readonly instruments = this.instrumentsState.asReadonly();
    readonly quotes = this.quotesState.asReadonly();
    readonly activeInstruments = computed(() =>
        this.instrumentsState().filter(
            (instrument) => instrument.status === "active",
        ),
    );

    listInstruments(
        query: InstrumentQuery = {},
    ): Observable<readonly Instrument[]> {
        return mockResponse(() =>
            filterInstruments(this.instrumentsState(), query),
        );
    }

    getInstrument(instrumentId: string): Observable<Instrument | undefined> {
        return mockResponse(() => {
            const instrument = this.instrumentsState().find(
                (candidate) => candidate.id === instrumentId,
            );
            return instrument ? { ...instrument } : undefined;
        });
    }

    getInstrumentBySymbol(symbol: string): Observable<Instrument | undefined> {
        return mockResponse(() => {
            const normalizedSymbol = symbol.trim().toLowerCase();
            const instrument = this.instrumentsState().find(
                (candidate) =>
                    candidate.symbol.toLowerCase() === normalizedSymbol,
            );
            return instrument ? { ...instrument } : undefined;
        });
    }

    searchInstruments(term: string): Observable<readonly Instrument[]> {
        return this.listInstruments({ search: term });
    }

    getQuote(instrumentId: string): Observable<InstrumentQuote | undefined> {
        return mockResponse(() => {
            const quote = this.quotesState().find(
                (candidate) => candidate.instrumentId === instrumentId,
            );
            return quote ? { ...quote } : undefined;
        });
    }

    listQuotes(
        instrumentIds?: readonly string[],
    ): Observable<readonly InstrumentQuote[]> {
        return mockResponse(() => {
            const ids = instrumentIds ? new Set(instrumentIds) : null;
            return this.quotesState()
                .filter((quote) => !ids || ids.has(quote.instrumentId))
                .map((quote) => ({ ...quote }));
        });
    }

    resetInstruments(): void {
        this.instrumentsState.set(createMockInstruments());
        this.quotesState.set(createMockQuotes());
    }
}
