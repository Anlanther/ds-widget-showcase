import { HttpClient, HttpParams } from "@angular/common/http";
import { Service, inject } from "@angular/core";
import type { Observable } from "rxjs";
import { map } from "rxjs";
import type {
    CatalogueSearchResponse,
    CompositionDefinition,
    CompositionExportDocument,
    CompositionImportResult,
    CompositionPublishResult,
    PortableCompositionDefinition,
    ProjectSummary,
    PublishedCompositionsResponse,
} from "../models/composition.model";
import {
    parseCatalogueSearchPayload,
    parseProjectsPayload,
} from "./catalogue.parsers";
import {
    parseCompositionPayload,
    parseCompositionsPayload,
    parseExportDocument,
    parseImportResult,
    parsePublishResult,
    parsePublishedCompositionsPayload,
} from "./compositions.parsers";

export interface CatalogueSearchParams {
    readonly environment: string;
    readonly q?: string;
    readonly domainId?: string;
    readonly projectId?: string;
    readonly publishes?: string;
    readonly subscribes?: string;
}

function compositionUrl(workflowId: string, suffix = ""): string {
    return `/api/compositions/${encodeURIComponent(workflowId)}${suffix}`;
}

function environmentUrl(environment: string): string {
    return `/api/environments/${encodeURIComponent(environment)}`;
}

function toHttpParams(params: CatalogueSearchParams): HttpParams {
    const query: Record<string, string> = {};
    for (const [key, value] of Object.entries({
        q: params.q,
        domainId: params.domainId,
        projectId: params.projectId,
        publishes: params.publishes,
        subscribes: params.subscribes,
    })) {
        if (value) {
            query[key] = value;
        }
    }
    return new HttpParams({ fromObject: query });
}

@Service()
export class CompositionsPersistence {
    private readonly http = inject(HttpClient);

    loadCompositions(): Observable<readonly CompositionDefinition[]> {
        return this.http
            .get<unknown>("/api/compositions")
            .pipe(map(parseCompositionsPayload));
    }

    loadProjects(): Observable<readonly ProjectSummary[]> {
        return this.http
            .get<unknown>("/api/projects")
            .pipe(map(parseProjectsPayload));
    }

    loadPublished(
        environment: string,
    ): Observable<PublishedCompositionsResponse> {
        return this.http
            .get<unknown>(`${environmentUrl(environment)}/compositions`)
            .pipe(map(parsePublishedCompositionsPayload));
    }

    searchCatalogue(
        params: CatalogueSearchParams,
    ): Observable<CatalogueSearchResponse> {
        return this.http
            .get<unknown>(
                `/api/catalogues/${encodeURIComponent(params.environment)}/search`,
                { params: toHttpParams(params) },
            )
            .pipe(map(parseCatalogueSearchPayload));
    }

    saveComposition(
        workflowId: string,
        expectedRevision: number,
        definition: PortableCompositionDefinition,
    ): Observable<CompositionDefinition> {
        return this.http
            .put<unknown>(compositionUrl(workflowId), {
                expectedRevision,
                definition,
            })
            .pipe(map(parseCompositionPayload));
    }

    importComposition(
        document: unknown,
        expectedRevision: number,
        dryRun = false,
    ): Observable<CompositionImportResult> {
        return this.http
            .post<unknown>("/api/compositions/import", {
                document,
                expectedRevision,
                dryRun,
            })
            .pipe(map(parseImportResult));
    }

    exportComposition(
        workflowId: string,
    ): Observable<CompositionExportDocument> {
        return this.http
            .get<unknown>(compositionUrl(workflowId, "/export"))
            .pipe(map(parseExportDocument));
    }

    publishComposition(
        environment: string,
        workflowId: string,
        expectedRevision: number,
        expectedPublicationRevision: number,
        reason?: string,
        dryRun = false,
    ): Observable<CompositionPublishResult> {
        return this.http
            .put<unknown>(
                `${environmentUrl(environment)}/compositions/${encodeURIComponent(workflowId)}`,
                {
                    expectedRevision,
                    expectedPublicationRevision,
                    ...(reason ? { reason } : {}),
                    dryRun,
                },
            )
            .pipe(map(parsePublishResult));
    }
}
