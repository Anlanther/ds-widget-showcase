import {
    Component,
    computed,
    inject,
    input,
    linkedSignal,
    output,
    signal,
} from "@angular/core";
import {
    DsBadge,
    DsBanner,
    DsButton,
    DsEmptyState,
    DsIconButton,
} from "@design-system/ui";
import { DsChipList, DsInput, DsSelect } from "@design-system/forms";
import type { DsChipListValue, DsSelectValue } from "@design-system/forms";
import { DsGridList, DsGridTile, DsInline } from "@design-system/layout";
import { AppCatalogStore } from "../../apps/state/app-catalog/app-catalog.store";
import {
    appendPlacements,
    catalogueEntryLookup,
    createDraftDefinition,
    deriveRequiredLinks,
    mergeDerivedLinks,
    portableDefinition,
    pruneLinks,
    workspacesForApp,
} from "../models/composition-draft";
import type {
    CatalogueSearchEntry,
    CompositionDefinition,
    CompositionLink,
    CompositionPlacement,
    CompositionWorkspace,
} from "../models/composition.model";
import { CompositionsStore } from "../state/compositions.store";

type PlacementField = "x" | "y" | "cols" | "rows";

interface EditorSource {
    readonly definition: CompositionDefinition | undefined;
    readonly isNew: boolean;
}

function cloneDefinition(
    definition: CompositionDefinition,
): CompositionDefinition {
    return JSON.parse(JSON.stringify(definition)) as CompositionDefinition;
}

@Component({
    selector: "app-composition-editor",
    imports: [
        DsBadge,
        DsBanner,
        DsButton,
        DsChipList,
        DsEmptyState,
        DsGridList,
        DsGridTile,
        DsIconButton,
        DsInline,
        DsInput,
        DsSelect,
    ],
    templateUrl: "./composition-editor.html",
    styleUrl: "./composition-editor.scss",
})
export class CompositionEditor {
    private readonly store = inject(CompositionsStore);
    private readonly appCatalog = inject(AppCatalogStore);

    readonly definition = input<CompositionDefinition | undefined>(undefined);
    readonly isNew = input(false);
    readonly exportRequested = output<string>();

    private readonly source = computed<EditorSource>(
        () => ({
            definition: this.definition(),
            isNew: this.isNew(),
        }),
        { debugName: "compositionEditor.source" },
    );
    protected readonly draft = linkedSignal<
        EditorSource,
        CompositionDefinition
    >({
        source: this.source,
        computation: ({ definition }) =>
            definition
                ? cloneDefinition(definition)
                : createDraftDefinition(undefined, new Map()),
        debugName: "compositionEditor.draft",
    });
    protected readonly dirty = linkedSignal<EditorSource, boolean>({
        source: this.source,
        computation: () => false,
        debugName: "compositionEditor.dirty",
    });
    protected readonly publishReason = linkedSignal<EditorSource, string>({
        source: this.source,
        computation: () => "",
        debugName: "compositionEditor.publishReason",
    });
    protected readonly activeWorkspaceKey = signal<string | null>(null, {
        debugName: "compositionEditor.activeWorkspaceKey",
    });

    protected readonly environment = this.store.environment;
    protected readonly saving = this.store.saving;
    protected readonly catalogueEntries = this.store.catalogueEntries;
    protected readonly catalogueLoading = this.store.catalogueLoading;
    protected readonly catalogueError = this.store.catalogueError;
    protected readonly catalogueQuery = this.store.catalogueQuery;
    protected readonly catalogueDomain = this.store.catalogueDomain;
    protected readonly catalogueProject = this.store.catalogueProject;
    protected readonly catalogueRevision = this.store.catalogueRevision;
    protected readonly publication = computed(() => {
        const definition = this.definition();
        return definition
            ? this.store.publicationFor(definition.workflowId)
            : undefined;
    });
    protected readonly apps = computed(() => this.appCatalog.apps(), {
        debugName: "compositionEditor.apps",
    });
    protected readonly appOptions = computed(
        () =>
            this.apps().map((app) => ({
                value: app.id,
                label: app.name,
                description: app.category,
            })),
        { debugName: "compositionEditor.appOptions" },
    );
    protected readonly maintainableProjects = computed(
        () =>
            this.store
                .projects()
                .filter((project) => project.workflowMaintainer),
        { debugName: "compositionEditor.maintainableProjects" },
    );
    protected readonly ownerOptions = computed(
        () =>
            this.maintainableProjects().map((project) => ({
                value: project.projectId,
                label: project.projectId,
                description: project.domainId,
            })),
        { debugName: "compositionEditor.ownerOptions" },
    );
    protected readonly domainOptions = computed(
        () => [
            { value: "", label: "All domains" },
            ...this.store.domainOptions().map((domainId) => ({
                value: domainId,
                label: domainId,
            })),
        ],
        { debugName: "compositionEditor.domainOptions" },
    );
    protected readonly projectFilterOptions = computed(
        () => [
            { value: "", label: "All projects" },
            ...this.store.projects().map((project) => ({
                value: project.projectId,
                label: project.projectId,
            })),
        ],
        { debugName: "compositionEditor.projectFilterOptions" },
    );
    protected readonly selectedApp = computed(() => {
        const appId = this.draft().appId;
        return this.apps().find((app) => app.id === appId);
    });
    protected readonly workspaceOptions = computed(() => {
        const app = this.selectedApp();
        return this.draft().workspaces.map((workspace) => ({
            value: workspace.key,
            label:
                app?.workspaces.find((item) => item.key === workspace.key)
                    ?.label ?? workspace.key,
        }));
    });
    protected readonly activeWorkspace = computed<
        CompositionWorkspace | undefined
    >(() => {
        const workspaces = this.draft().workspaces;
        const activeKey = this.activeWorkspaceKey();
        return (
            workspaces.find((workspace) => workspace.key === activeKey) ??
            workspaces[0]
        );
    });
    protected readonly activeWorkspaceId = computed(
        () => this.activeWorkspace()?.key ?? "",
        { debugName: "compositionEditor.activeWorkspaceId" },
    );
    protected readonly placementWidgetOptions = computed(() => {
        const workspace = this.activeWorkspace();
        return (workspace?.widgetTypes ?? []).map((widgetType) => ({
            value: widgetType,
            label: this.widgetLabel(widgetType),
        }));
    });
    protected readonly workflowIdError = computed(() => {
        const workflowId = this.draft().workflowId.trim();
        if (!this.isNew() || workflowId.length === 0) {
            return undefined;
        }
        return /^[a-z0-9]+(-[a-z0-9]+)*$/.test(workflowId)
            ? undefined
            : "Use kebab-case, for example research-task-routing";
    });
    protected readonly formValid = computed(() => {
        const draft = this.draft();
        return (
            draft.workflowId.trim().length > 0 &&
            draft.appId.length > 0 &&
            draft.ownerProjectId.length > 0 &&
            draft.workspaces.length > 0 &&
            draft.workspaces.every(
                (workspace) =>
                    workspace.placements.length > 0 &&
                    workspace.widgetTypes.length > 0,
            )
        );
    });
    protected readonly canSave = computed(
        () => this.formValid() && !this.saving(),
    );
    protected readonly canPublish = computed(
        () =>
            this.definition() !== undefined &&
            this.draft().revision > 0 &&
            !this.dirty() &&
            !this.saving(),
    );
    protected readonly canExport = computed(
        () => this.definition() !== undefined && !this.isNew(),
    );
    protected readonly hasUnpublishedChanges = computed(() => {
        const publication = this.publication();
        if (!publication) {
            return true;
        }
        return (
            publication.definitionRevision !== this.draft().revision ||
            this.dirty()
        );
    });

    protected widgetLabel(widgetType: string): string {
        return this.entryFor(widgetType)?.metadata.name ?? widgetType;
    }

    protected entryFor(widgetType: string): CatalogueSearchEntry | undefined {
        return catalogueEntryLookup(this.catalogueEntries()).get(widgetType);
    }

    protected isPlaced(widgetType: string): boolean {
        return (
            this.activeWorkspace()?.widgetTypes.includes(widgetType) ?? false
        );
    }

    protected selectWorkspace(value: DsChipListValue): void {
        const selected = Array.isArray(value) ? value[0] : value;
        if (typeof selected === "string") {
            this.activeWorkspaceKey.set(selected);
        }
    }

    protected onWorkflowIdChange(value: string): void {
        this.updateDraft((draft) => ({ ...draft, workflowId: value }));
    }

    protected onAppChange(value: DsSelectValue): void {
        if (typeof value !== "string") {
            return;
        }
        const app = this.apps().find((item) => item.id === value);
        const lookup = catalogueEntryLookup(this.catalogueEntries());
        this.updateDraft((draft) => ({
            ...draft,
            appId: value,
            workspaces: app
                ? workspacesForApp(app, draft.workspaces, lookup)
                : [],
        }));
    }

    protected onOwnerChange(value: DsSelectValue): void {
        if (typeof value === "string") {
            this.updateDraft((draft) => ({
                ...draft,
                ownerProjectId: value,
            }));
        }
    }

    protected onCatalogueQuery(value: string): void {
        this.store.setCatalogueQuery(value);
    }

    protected onCatalogueDomain(value: DsSelectValue): void {
        this.store.setCatalogueDomain(typeof value === "string" ? value : "");
    }

    protected onCatalogueProject(value: DsSelectValue): void {
        this.store.setCatalogueProject(typeof value === "string" ? value : "");
    }

    protected clearCatalogueFilters(): void {
        this.store.clearCatalogueFilters();
    }

    protected addWidget(entry: CatalogueSearchEntry): void {
        const workspaceKey = this.activeWorkspace()?.key;
        if (!workspaceKey || entry.disabled) {
            return;
        }
        const lookup = catalogueEntryLookup(this.catalogueEntries());
        this.updateWorkspaces((workspaces) =>
            workspaces.map((workspace) => {
                if (
                    workspace.key !== workspaceKey ||
                    workspace.widgetTypes.includes(entry.widgetType)
                ) {
                    return workspace;
                }
                const widgetTypes = [
                    ...workspace.widgetTypes,
                    entry.widgetType,
                ];
                return {
                    ...workspace,
                    widgetTypes,
                    placements: appendPlacements(
                        workspace.placements,
                        [entry.widgetType],
                        lookup,
                    ),
                    requiredLinks: mergeDerivedLinks(
                        workspace.requiredLinks,
                        deriveRequiredLinks(widgetTypes, lookup),
                    ),
                };
            }),
        );
    }

    protected removePlacement(placementId: string): void {
        this.updateWorkspaces((workspaces) =>
            workspaces.map((workspace) => {
                const placement = workspace.placements.find(
                    (item) => item.placementId === placementId,
                );
                if (!placement) {
                    return workspace;
                }
                const widgetTypes = workspace.widgetTypes.filter(
                    (widgetType) => widgetType !== placement.widgetType,
                );
                return {
                    ...workspace,
                    widgetTypes,
                    placements: workspace.placements.filter(
                        (item) => item.placementId !== placementId,
                    ),
                    requiredLinks: pruneLinks(
                        workspace.requiredLinks,
                        widgetTypes,
                    ),
                };
            }),
        );
    }

    protected updatePlacementField(
        placementId: string,
        field: PlacementField,
        value: string,
    ): void {
        const parsed = Number.parseInt(value, 10);
        if (!Number.isFinite(parsed)) {
            return;
        }
        this.updateWorkspaces((workspaces) =>
            workspaces.map((workspace) => ({
                ...workspace,
                placements: workspace.placements.map((placement) =>
                    placement.placementId === placementId
                        ? { ...placement, [field]: parsed }
                        : placement,
                ),
            })),
        );
    }

    protected updateLinkMessage(linkIndex: number, message: string): void {
        this.updateActiveWorkspace((workspace) => ({
            ...workspace,
            requiredLinks: workspace.requiredLinks.map((link, index) =>
                index === linkIndex ? { ...link, message } : link,
            ),
        }));
    }

    protected updateLinkPublisher(
        linkIndex: number,
        value: DsSelectValue,
    ): void {
        if (typeof value !== "string") {
            return;
        }
        this.updateActiveWorkspace((workspace) => ({
            ...workspace,
            requiredLinks: workspace.requiredLinks.map((link, index) =>
                index === linkIndex ? { ...link, publisher: value } : link,
            ),
        }));
    }

    protected updateLinkSubscribers(
        linkIndex: number,
        value: DsSelectValue,
    ): void {
        const subscribers = Array.isArray(value)
            ? value.filter((item): item is string => typeof item === "string")
            : typeof value === "string"
              ? [value]
              : [];
        this.updateActiveWorkspace((workspace) => ({
            ...workspace,
            requiredLinks: workspace.requiredLinks.map((link, index) =>
                index === linkIndex ? { ...link, subscribers } : link,
            ),
        }));
    }

    protected addDerivedLink(): void {
        this.updateActiveWorkspace((workspace) => {
            const lookup = catalogueEntryLookup(this.catalogueEntries());
            return {
                ...workspace,
                requiredLinks: mergeDerivedLinks(
                    workspace.requiredLinks,
                    deriveRequiredLinks(workspace.widgetTypes, lookup),
                ),
            };
        });
    }

    protected removeLink(linkIndex: number): void {
        this.updateActiveWorkspace((workspace) => ({
            ...workspace,
            requiredLinks: workspace.requiredLinks.filter(
                (_, index) => index !== linkIndex,
            ),
        }));
    }

    protected onPublishReasonChange(value: string): void {
        this.publishReason.set(value);
    }

    protected onSave(): void {
        const draft = this.draft();
        if (!this.canSave()) {
            return;
        }
        this.store.saveComposition(
            draft.workflowId.trim(),
            draft.revision,
            portableDefinition(draft),
        );
    }

    protected onPublish(): void {
        const draft = this.draft();
        if (!this.canPublish()) {
            return;
        }
        this.store.publishComposition(
            draft.workflowId,
            draft.revision,
            this.publication()?.publicationRevision ?? 0,
            this.publishReason().trim() || undefined,
        );
    }

    protected onExport(): void {
        if (!this.canExport()) {
            return;
        }
        this.exportRequested.emit(this.draft().workflowId);
    }

    protected placementSubtitle(placement: CompositionPlacement): string {
        const entry = this.entryFor(placement.widgetType);
        const parts = [placement.widgetType];
        if (entry?.domainId) {
            parts.push(entry.domainId);
        }
        if (entry?.disabled) {
            parts.push("unavailable");
        }
        return parts.join(" - ");
    }

    protected placementPublishes(
        placement: CompositionPlacement,
    ): readonly string[] {
        return this.entryFor(placement.widgetType)?.metadata.publishes ?? [];
    }

    protected placementSubscribes(
        placement: CompositionPlacement,
    ): readonly string[] {
        return this.entryFor(placement.widgetType)?.metadata.subscribes ?? [];
    }

    protected linkLabel(link: CompositionLink): string {
        return `${link.message} from ${link.publisher}`;
    }

    private updateDraft(
        update: (draft: CompositionDefinition) => CompositionDefinition,
    ): void {
        this.draft.update(update);
        this.dirty.set(true);
    }

    private updateWorkspaces(
        update: (
            workspaces: readonly CompositionWorkspace[],
        ) => readonly CompositionWorkspace[],
    ): void {
        this.updateDraft((draft) => ({
            ...draft,
            workspaces: update(draft.workspaces),
        }));
    }

    private updateActiveWorkspace(
        update: (workspace: CompositionWorkspace) => CompositionWorkspace,
    ): void {
        const key = this.activeWorkspace()?.key;
        if (!key) {
            return;
        }
        this.updateWorkspaces((workspaces) =>
            workspaces.map((workspace) =>
                workspace.key === key ? update(workspace) : workspace,
            ),
        );
    }
}
