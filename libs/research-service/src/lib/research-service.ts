import { HttpClient } from "@angular/common/http";
import { Service, inject, signal } from "@angular/core";
import type { Observable } from "rxjs";
import type { CreditRating } from "./research-service.types";
import { mockResponse } from "./internal/mock-response";
import { createMockCreditRatings } from "./internal/mock-research";

/**
 * Mock issuer research and credit ratings service for widgets.
 * Methods return cold Observables that emit local fixture data until HTTP endpoints are wired.
 */
@Service()
export class ResearchService {
    /**
     * Reserved for the future HTTP transport.
     * Injected optionally so widgets can consume the mock service without providing HttpClient.
     */
    protected readonly http = inject(HttpClient, { optional: true });

    private readonly ratingsState = signal<readonly CreditRating[]>(
        createMockCreditRatings(),
    );

    readonly ratings = this.ratingsState.asReadonly();

    getCreditRating(instrumentId: string): Observable<CreditRating | undefined> {
        return mockResponse(() => {
            const rating = this.ratingsState().find(
                (candidate) => candidate.instrumentId === instrumentId,
            );
            return rating ? { ...rating } : undefined;
        });
    }

    listCreditRatings(
        instrumentIds?: readonly string[],
    ): Observable<readonly CreditRating[]> {
        return mockResponse(() => {
            const ids = instrumentIds ? new Set(instrumentIds) : null;
            return this.ratingsState()
                .filter((rating) => !ids || ids.has(rating.instrumentId))
                .map((rating) => ({ ...rating }));
        });
    }

    resetResearch(): void {
        this.ratingsState.set(createMockCreditRatings());
    }
}
