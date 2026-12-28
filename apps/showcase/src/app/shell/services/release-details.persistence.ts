import { HttpClient } from "@angular/common/http";
import { Service, inject } from "@angular/core";
import { forkJoin, map } from "rxjs";
import type { Observable } from "rxjs";
import type {
    EnvironmentReleaseDetails,
    ReleaseDataEnvironment,
} from "../models/release-details.model";
import { parseEnvironmentReleaseDetails } from "./release-details.parsers";

@Service()
export class ReleaseDetailsPersistence {
    private readonly http = inject(HttpClient);

    loadEnvironment(
        environment: ReleaseDataEnvironment,
    ): Observable<EnvironmentReleaseDetails> {
        const encodedEnvironment = encodeURIComponent(environment);
        const environmentUrl = `/api/environments/${encodedEnvironment}`;
        return forkJoin({
            pointers: this.http.get<unknown>(`${environmentUrl}/pointers`),
            releases: this.http.get<unknown>("/api/releases"),
            disabled: this.http.get<unknown>(
                `${environmentUrl}/disabled-widgets`,
            ),
            catalogue: this.http.get<unknown>(
                `/api/catalogues/${encodedEnvironment}`,
            ),
        }).pipe(
            map(({ pointers, releases, disabled, catalogue }) =>
                parseEnvironmentReleaseDetails(
                    environment,
                    pointers,
                    releases,
                    disabled,
                    catalogue,
                ),
            ),
        );
    }
}
