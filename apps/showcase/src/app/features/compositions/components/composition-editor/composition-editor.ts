import {
    Component,
    computed,
    inject,
    input,
    linkedSignal,
    output,
    signal,
} from "@angular/core";
import { DsEmptyState } from "@design-system/ui";
import type { DsSelectValue } from "@design-system/forms";
import { AppCatalogStore } from "../../../apps/state/app-catalog/app-catalog.store";
import {
    addWidgetToWorkspace,
    catalogueEntryLookup,
    createDraftDefinition,
    portableDefinition,
    removePlacementFromWorkspace,
    workspacesForApp,
} from "../../models/composition-draft";
import type {
    CatalogueSearchEntry,
    CompositionDefinition,
    CompositionLink,
    CompositionPlacement,
    CompositionWorkspace,
} from "../../models/composition.model";
import { CompositionsStore } from "../../state/compositions.store";
import { CompositionCatalogue } from "../composition-catalogue/composition-catalogue";
import { CompositionEditorActions } from "../composition-editor-actions/composition-editor-actions";
import { CompositionEditorMeta } from "../composition-editor-meta/composition-editor-meta";
import { CompositionWorkspaceEditor } from "../composition-workspace-editor/composition-workspace-editor";

interface EditorSource {
    readonly definition: CompositionDefinition | undefined;
    readonly isNew: boolean;
    readonly initialAppId: string | undefined;
}

function cloneDefinition(
    definition: CompositionDefinition,
): CompositionDefinition {
    return JSON.parse(JSON.stringify(definition)) as CompositionDefinition;
}

@Component({
    selector: "app-composition-editor",
    imports: [
        CompositionCatalogue,
        CompositionEditorActions,
        CompositionEditorMeta,
        CompositionWorkspaceEditor,
        DsEmptyState,
    ],
    templateUrl: "./composition-editor.html",
    styleUrl: "./composition-editor.scss",
})
export class CompositionEditor {
    private readonly store = inject(CompositionsStore);
    private readonly appCatalog = inject(AppCatalogStore);

    readonly definition = input<CompositionDefinition | undefined>(undefined);
    readonly isNew = input(false);
    readonly initialAppId = input<string | undefined>(undefined);
    readonly exportRequested = output<string>();

    protected readonly environment = this.store.environment;
    protected readonly saving = this.store.saving;
    protected readonly catalogueEntries = this.store.catalogueEntries;
    protected readonly apps = computed(() => this.appCatalog.apps(), {
        debugName: "compositionEditor.apps",
    });

    private readonly source = computed<EditorSource>(
        () => ({
            definition: this.definition(),
            isNew: this.isNew(),
            initialAppId: this.initialAppId(),
        }),
        { debugName: "compositionEditor.source" },
    );
    protected readonly draft = linkedSignal<
        EditorSource,
        CompositionDefinition
    >({
        source: this.source,
        computation: ({ definition, initialAppId }) => {
            if (definition) {
                return cloneDefinition(definition);
            }
            const app = initialAppId
                ? this.apps().find((item) => item.id === initialAppId)
                : undefined;
            const draft = createDraftDefinition(
                app,
                catalogueEntryLookup(this.catalogueEntries()),
            );
            return app ? { ...draft, workflowId: app.slug } : draft;
        },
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

    protected readonly publication = computed(() => {
        const definition = this.definition();
        return definition
            ? this.store.publicationFor(definition.workflowId)
            : undefined;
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

    private readonly catalogueLookup = computed(
        () => catalogueEntryLookup(this.catalogueEntries()),
        { debugName: "compositionEditor.catalogueLookup" },
    );

    protected readonly placementWidgetOptions = computed(() => {
        const workspace = this.activeWorkspace();
        const lookup = this.catalogueLookup();
        return (workspace?.widgetTypes ?? []).map((widgetType) => ({
            value: widgetType,
            label: lookup.get(widgetType)?.metadata.name ?? widgetType,
        }));
    });

    protected selectWorkspace(workspaceKey: string): void {
        this.activeWorkspaceKey.set(workspaceKey);
    }

    protected onWorkflowIdChange(value: string): void {
        this.updateDraft((draft) => ({ ...draft, workflowId: value }));
    }

    protected onAppChange(value: DsSelectValue): void {
        if (typeof value !== "string") {
            return;
        }
        const app = this.apps().find((item) => item.id === value);
        const lookup = this.catalogueLookup();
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

    protected addWidget(entry: CatalogueSearchEntry): void {
        const workspaceKey = this.activeWorkspace()?.key;
        if (!workspaceKey || entry.disabled) {
            return;
        }
        const lookup = this.catalogueLookup();
        this.updateWorkspaces((workspaces) =>
            workspaces.map((workspace) =>
                workspace.key === workspaceKey
                    ? addWidgetToWorkspace(workspace, entry.widgetType, lookup)
                    : workspace,
            ),
        );
    }

    protected removePlacement(placementId: string): void {
        this.updateWorkspaces((workspaces) =>
            workspaces.map((workspace) =>
                removePlacementFromWorkspace(workspace, placementId),
            ),
        );
    }

    protected onPlacementsChanged(
        placements: readonly CompositionPlacement[],
    ): void {
        this.updateActiveWorkspace((workspace) => ({
            ...workspace,
            placements,
        }));
    }

    protected onRequiredLinksChanged(
        requiredLinks: readonly CompositionLink[],
    ): void {
        this.updateActiveWorkspace((workspace) => ({
            ...workspace,
            requiredLinks,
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
