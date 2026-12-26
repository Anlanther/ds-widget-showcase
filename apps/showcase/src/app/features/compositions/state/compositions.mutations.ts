import type { DestroyRef } from "@angular/core";
import {
    EMPTY,
    Subject,
    catchError,
    concatMap,
    finalize,
    map,
    tap,
} from "rxjs";
import type { Observable } from "rxjs";
import type {
    CompositionDefinition,
    CompositionImportResult,
    CompositionPublication,
    CompositionPublishResult,
    PortableCompositionDefinition,
} from "../models/composition.model";
import type { CompositionsPersistence } from "./compositions.persistence";

export type CompositionMutation =
    | {
          readonly kind: "save";
          readonly workflowId: string;
          readonly expectedRevision: number;
          readonly definition: PortableCompositionDefinition;
      }
    | {
          readonly kind: "import";
          readonly document: unknown;
          readonly expectedRevision: number;
      }
    | {
          readonly kind: "publish";
          readonly environment: string;
          readonly workflowId: string;
          readonly expectedRevision: number;
          readonly expectedPublicationRevision: number;
          readonly reason?: string;
      };

export interface PublishedCompositionUpdate {
    readonly environment: string;
    readonly publication: CompositionPublication;
    readonly catalogueRevision: number;
}

export interface CompositionMutationOutcome {
    readonly definition: CompositionDefinition;
    readonly statusMessage: string;
    readonly selectWorkflowId?: string;
    readonly published?: PublishedCompositionUpdate;
}

function savedOutcome(
    definition: CompositionDefinition,
): CompositionMutationOutcome {
    return {
        definition,
        selectWorkflowId: definition.workflowId,
        statusMessage: `Saved ${definition.workflowId} revision ${definition.revision}`,
    };
}

function importedOutcome(
    result: CompositionImportResult,
): CompositionMutationOutcome {
    const { definition, imported, revision } = result;
    return {
        definition,
        selectWorkflowId: definition.workflowId,
        statusMessage: imported
            ? `Imported ${definition.workflowId} revision ${revision}`
            : `Import unchanged for ${definition.workflowId} revision ${revision}`,
    };
}

function publishedOutcome(
    environment: string,
    workflowId: string,
    result: CompositionPublishResult,
): CompositionMutationOutcome {
    return {
        definition: result.definition,
        statusMessage: `Published ${workflowId} revision ${result.definition.revision} to ${environment} (publication ${result.publication.publicationRevision})`,
        published: {
            environment,
            publication: result.publication,
            catalogueRevision: result.catalogueRevision,
        },
    };
}

export function executeCompositionMutation(
    persistence: CompositionsPersistence,
    mutation: CompositionMutation,
): Observable<CompositionMutationOutcome> {
    switch (mutation.kind) {
        case "save":
            return persistence
                .saveComposition(
                    mutation.workflowId,
                    mutation.expectedRevision,
                    mutation.definition,
                )
                .pipe(map(savedOutcome));
        case "import":
            return persistence
                .importComposition(mutation.document, mutation.expectedRevision)
                .pipe(map(importedOutcome));
        case "publish":
            return persistence
                .publishComposition(
                    mutation.environment,
                    mutation.workflowId,
                    mutation.expectedRevision,
                    mutation.expectedPublicationRevision,
                    mutation.reason,
                )
                .pipe(
                    map((result) =>
                        publishedOutcome(
                            mutation.environment,
                            mutation.workflowId,
                            result,
                        ),
                    ),
                );
    }
}

export interface CompositionMutationQueueOptions {
    readonly execute: (
        mutation: CompositionMutation,
    ) => Observable<CompositionMutationOutcome>;
    readonly onSuccess: (outcome: CompositionMutationOutcome) => void;
    readonly onError: (error: unknown) => void;
    readonly onPendingChange: (pending: number) => void;
}

export class CompositionMutationQueue {
    private readonly mutations = new Subject<CompositionMutation>();
    private pending = 0;

    constructor(
        destroyRef: DestroyRef,
        private readonly options: CompositionMutationQueueOptions,
    ) {
        this.mutations
            .pipe(
                concatMap((mutation) =>
                    this.options.execute(mutation).pipe(
                        tap({
                            next: (outcome) => this.options.onSuccess(outcome),
                            error: (error: unknown) =>
                                this.options.onError(error),
                        }),
                        catchError(() => EMPTY),
                        finalize(() => this.updatePending((count) => count - 1)),
                    ),
                ),
            )
            .subscribe();
        destroyRef.onDestroy(() => this.mutations.complete());
    }

    enqueue(mutation: CompositionMutation): void {
        this.updatePending((count) => count + 1);
        this.mutations.next(mutation);
    }

    private updatePending(update: (current: number) => number): void {
        this.pending = Math.max(0, update(this.pending));
        this.options.onPendingChange(this.pending);
    }
}
