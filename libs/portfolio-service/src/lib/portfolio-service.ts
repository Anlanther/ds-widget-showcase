import { HttpClient } from "@angular/common/http";
import { Service, inject, signal } from "@angular/core";
import type { Observable } from "rxjs";
import type { PortfolioExposure } from "./portfolio-service.types";
import { mockResponse } from "./internal/mock-response";
import { createMockExposures } from "./internal/mock-portfolios";

/**
 * Mock portfolio exposure service for widgets.
 * Methods return cold Observables that emit local fixture data until HTTP endpoints are wired.
 */
@Service()
export class PortfolioService {
    /**
     * Reserved for the future HTTP transport.
     * Injected optionally so widgets can consume the mock service without providing HttpClient.
     */
    protected readonly http = inject(HttpClient, { optional: true });

    private readonly exposuresState = signal<readonly PortfolioExposure[]>(
        createMockExposures(),
    );

    readonly exposures = this.exposuresState.asReadonly();

    getExposure(
        instrumentId: string,
    ): Observable<PortfolioExposure | undefined> {
        return mockResponse(() => {
            const exposure = this.exposuresState().find(
                (candidate) => candidate.instrumentId === instrumentId,
            );
            return exposure ? { ...exposure } : undefined;
        });
    }

    listExposures(
        instrumentIds?: readonly string[],
    ): Observable<readonly PortfolioExposure[]> {
        return mockResponse(() => {
            const ids = instrumentIds ? new Set(instrumentIds) : null;
            return this.exposuresState()
                .filter((exposure) => !ids || ids.has(exposure.instrumentId))
                .map((exposure) => ({ ...exposure }));
        });
    }

    resetPortfolios(): void {
        this.exposuresState.set(createMockExposures());
    }
}
