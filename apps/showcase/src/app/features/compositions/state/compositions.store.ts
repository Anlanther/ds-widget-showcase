import {
    DestroyRef,
    Injectable,
    computed,
    inject,
    signal,
} from "@angular/core";
import { rxResource } from "@angular/core/rxjs-interop";
import type {
    CatalogueSearchEntry,
    CompositionDefinition,
    CompositionPublication,
    PortableCompositionDefinition,
    ProjectSummary,
    PublishedComposition,
    PublishedCompositionsResponse,
} from "../models/composition.model";
import { errorText, toErrorMessage } from "./compositions.errors";
import {
    CompositionMutationQueue,
    executeCompositionMutation,
} from "./compositions.mutations";
import type {
    CompositionMutation,
    CompositionMutationOutcome,
    PublishedCompositionUpdate,
} from "./compositions.mutations";
import { CompositionsPersistence } from "./compositions.persistence";

export type CompositionEnvironment = "preview" | "development";

function byWorkflowId(
    first: { readonly workflowId: string },
    second: { readonly workflowId: string },
): number {
    return first.workflowId.localeCompare(second.workflowId);
}

function sortDefinitions<TDefinition extends { readonly workflowId: string }>(
    definitions: readonly TDefinition[],
): readonly TDefinition[] {
    return [...definitions].sort(byWorkflowId);
}

function upsertDefinition<TDefinition extends { readonly workflowId: string }>(
    definitions: readonly TDefinition[],
    definition: TDefinition,
): readonly TDefinition[] {
    const next = definitions.some(
        (item) => item.workflowId === definition.workflowId,
    )
        ? definitions.map((item) =>
              item.workflowId === definition.workflowId ? definition : item,
          )
        : [...definitions, definition];
    return next.sort(byWorkflowId);
}

/**
 * Route-scoped shared composition authoring state.
 * Loads definitions, project ownership, environment publications and
 * access-filtered catalogue search results, and serializes writes.
 */
@Injectable()
export class CompositionsStore {
    private readonly persistence = inject(CompositionsPersistence);
    private readonly destroyRef = inject(DestroyRef);

    private readonly environmentState = signal<CompositionEnvironment>(
        "development",
        { debugName: "compositions.environment" },
    );
    private readonly compositionsOverride = signal<
        readonly CompositionDefinition[] | null
    >(null, {
        debugName: "compositions.override",
    });
    private readonly publishedOverride =
        signal<PublishedCompositionsResponse | null>(null, {
            debugName: "compositions.publishedOverride",
        });
    private readonly pending = signal(0, {
        debugName: "compositions.pending",
    });
    private readonly saveErrorState = signal<string | null>(null, {
        debugName: "compositions.saveError",
    });
    private readonly statusMessageState = signal<string | null>(null, {
        debugName: "compositions.statusMessage",
    });
    private readonly lastSavedWorkflowIdState = signal<string | null>(null, {
        debugName: "compositions.lastSavedWorkflowId",
    });
    private readonly catalogueQueryState = signal("", {
        debugName: "compositions.catalogueQuery",
    });
    private readonly catalogueDomainState = signal("", {
        debugName: "compositions.catalogueDomain",
    });
    private readonly catalogueProjectState = signal("", {
        debugName: "compositions.catalogueProject",
    });

    private readonly compositionsResource = rxResource({
        stream: () => this.persistence.loadCompositions(),
        debugName: "compositions.definitions",
    });
    private readonly projectsResource = rxResource({
        stream: () => this.persistence.loadProjects(),
        debugName: "compositions.projects",
    });
    private readonly publishedResource = rxResource({
        params: () => this.environmentState(),
        stream: ({ params }) => this.persistence.loadPublished(params),
        debugName: "compositions.published",
    });
    private readonly catalogueResource = rxResource({
        params: () => ({
            environment: this.environmentState(),
            q: this.catalogueQueryState().trim(),
            domainId: this.catalogueDomainState(),
            projectId: this.catalogueProjectState(),
        }),
        stream: ({ params }) =>
            this.persistence.searchCatalogue({
                environment: params.environment,
                q: params.q || undefined,
                domainId: params.domainId || undefined,
                projectId: params.projectId || undefined,
            }),
        debugName: "compositions.catalogue",
    });

    readonly environment = this.environmentState.asReadonly();
    readonly catalogueQuery = this.catalogueQueryState.asReadonly();
    readonly catalogueDomain = this.catalogueDomainState.asReadonly();
    readonly catalogueProject = this.catalogueProjectState.asReadonly();
    readonly compositions = computed<readonly CompositionDefinition[]>(
        () =>
            sortDefinitions(
                this.compositionsOverride() ??
                    this.compositionsResource.value() ??
                    [],
            ),
        { debugName: "compositions.compositions" },
    );
    readonly projects = computed<readonly ProjectSummary[]>(
        () => this.projectsResource.value() ?? [],
        { debugName: "compositions.projects" },
    );
    readonly published = computed<PublishedCompositionsResponse | undefined>(
        () => {
            const environment = this.environmentState();
            const override = this.publishedOverride();
            if (override?.environment === environment) {
                return override;
            }
            const value = this.publishedResource.value();
            return value?.environment === environment ? value : undefined;
        },
        { debugName: "compositions.published" },
    );
    readonly publications = computed<
        ReadonlyMap<string, CompositionPublication>
    >(() => {
        const map = new Map<string, CompositionPublication>();
        for (const composition of this.published()?.compositions ?? []) {
            map.set(composition.workflowId, composition.publication);
        }
        return map;
    });
    readonly catalogueEntries = computed<readonly CatalogueSearchEntry[]>(
        () => this.catalogueResource.value()?.entries ?? [],
        { debugName: "compositions.catalogueEntries" },
    );
    readonly catalogueRevision = computed<number | null>(
        () => this.catalogueResource.value()?.catalogueRevision ?? null,
        { debugName: "compositions.catalogueRevision" },
    );
    readonly loading = computed(
        () =>
            this.compositionsResource.isLoading() ||
            this.projectsResource.isLoading(),
        { debugName: "compositions.loading" },
    );
    readonly catalogueLoading = this.catalogueResource.isLoading;
    readonly saving = computed(() => this.pending() > 0, {
        debugName: "compositions.saving",
    });
    readonly saveError = this.saveErrorState.asReadonly();
    readonly statusMessage = this.statusMessageState.asReadonly();
    readonly lastSavedWorkflowId = this.lastSavedWorkflowIdState.asReadonly();
    readonly loadError = computed(
        () =>
            errorText(
                this.compositionsResource.error(),
                "The shared compositions could not be loaded.",
            ) ??
            errorText(
                this.projectsResource.error(),
                "The project registry could not be loaded.",
            ),
        { debugName: "compositions.loadError" },
    );
    readonly catalogueError = computed(
        () =>
            errorText(
                this.catalogueResource.error(),
                "The candidate widget catalogue could not be searched.",
            ),
        { debugName: "compositions.catalogueError" },
    );
    readonly domainOptions = computed<readonly string[]>(
        () =>
            Array.from(
                new Set(this.projects().map((item) => item.domainId)),
            ).sort((first, second) => first.localeCompare(second)),
        { debugName: "compositions.domainOptions" },
    );
    private readonly mutationQueue: CompositionMutationQueue;

    constructor() {
        this.mutationQueue = new CompositionMutationQueue(this.destroyRef, {
            execute: (mutation) =>
                executeCompositionMutation(this.persistence, mutation),
            onSuccess: (outcome) => {
                this.applyOutcome(outcome);
                this.saveErrorState.set(null);
            },
            onError: (error) => this.saveErrorState.set(toErrorMessage(error)),
            onPendingChange: (pending) => this.pending.set(pending),
        });
    }

    setEnvironment(environment: CompositionEnvironment): void {
        if (this.environmentState() === environment) {
            return;
        }
        this.environmentState.set(environment);
        this.clearStatusMessages();
    }

    setCatalogueQuery(value: string): void {
        this.catalogueQueryState.set(value);
    }

    setCatalogueDomain(value: string): void {
        this.catalogueDomainState.set(value);
    }

    setCatalogueProject(value: string): void {
        this.catalogueProjectState.set(value);
    }

    clearCatalogueFilters(): void {
        this.catalogueQueryState.set("");
        this.catalogueDomainState.set("");
        this.catalogueProjectState.set("");
    }

    saveComposition(
        workflowId: string,
        expectedRevision: number,
        definition: PortableCompositionDefinition,
    ): void {
        this.enqueue({
            kind: "save",
            workflowId,
            expectedRevision,
            definition,
        });
    }

    importComposition(document: unknown, expectedRevision: number): void {
        this.enqueue({
            kind: "import",
            document,
            expectedRevision,
        });
    }

    publishComposition(
        workflowId: string,
        expectedRevision: number,
        expectedPublicationRevision: number,
        reason?: string,
    ): void {
        this.enqueue({
            kind: "publish",
            environment: this.environmentState(),
            workflowId,
            expectedRevision,
            expectedPublicationRevision,
            reason,
        });
    }

    reload(): void {
        this.compositionsOverride.set(null);
        this.publishedOverride.set(null);
        this.clearStatusMessages();
        this.compositionsResource.reload();
        this.projectsResource.reload();
        this.publishedResource.reload();
        this.catalogueResource.reload();
    }

    publicationFor(workflowId: string): CompositionPublication | undefined {
        return this.publications().get(workflowId);
    }

    private enqueue(mutation: CompositionMutation): void {
        this.clearStatusMessages();
        this.mutationQueue.enqueue(mutation);
    }

    private applyOutcome(outcome: CompositionMutationOutcome): void {
        this.upsertComposition(outcome.definition);
        if (outcome.published) {
            this.upsertPublished(outcome.published, outcome.definition);
        }
        if (outcome.selectWorkflowId) {
            this.lastSavedWorkflowIdState.set(outcome.selectWorkflowId);
        }
        this.statusMessageState.set(outcome.statusMessage);
    }

    private upsertComposition(definition: CompositionDefinition): void {
        this.compositionsOverride.set(
            upsertDefinition(this.compositions(), definition),
        );
    }

    private upsertPublished(
        update: PublishedCompositionUpdate,
        definition: CompositionDefinition,
    ): void {
        const current = this.published();
        const compositions =
            current?.environment === update.environment
                ? current.compositions
                : [];
        const publishedDefinition: PublishedComposition = {
            ...definition,
            publication: update.publication,
        };
        this.publishedOverride.set({
            environment: update.environment,
            catalogueRevision: update.catalogueRevision,
            compositions: upsertDefinition(compositions, publishedDefinition),
        });
    }

    private clearStatusMessages(): void {
        this.saveErrorState.set(null);
        this.statusMessageState.set(null);
    }
}
