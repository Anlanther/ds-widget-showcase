import {
    Component,
    computed,
    effect,
    inject,
    signal,
    untracked,
} from "@angular/core";
import {
    DsBadge,
    DsBanner,
    DsButton,
    DsEmptyState,
    DsPageHeader,
} from "@design-system/ui";
import { DsSelect } from "@design-system/forms";
import type { DsSelectValue } from "@design-system/forms";
import { DsInline } from "@design-system/layout";
import { AppCatalogStore } from "../apps/state/app-catalog/app-catalog.store";
import { CompositionEditor } from "./components/composition-editor/composition-editor";
import { CompositionExportDialog } from "./components/composition-export-dialog/composition-export-dialog";
import { CompositionImportDialog } from "./components/composition-import-dialog/composition-import-dialog";
import type { CompositionDefinition } from "./models/composition.model";
import type { CompositionEnvironment } from "./state/compositions.store";
import { CompositionsStore } from "./state/compositions.store";

const ENVIRONMENT_OPTIONS = [
    {
        value: "development",
        label: "Development",
        description: "Non-production verification environment",
    },
    {
        value: "preview",
        label: "Preview",
        description: "Early build preview environment",
    },
];

@Component({
    selector: "app-compositions-page",
    imports: [
        CompositionEditor,
        CompositionExportDialog,
        CompositionImportDialog,
        DsBadge,
        DsBanner,
        DsButton,
        DsEmptyState,
        DsInline,
        DsPageHeader,
        DsSelect,
    ],
    templateUrl: "./compositions-page.html",
    styleUrl: "./compositions-page.scss",
})
export class CompositionsPage {
    protected readonly store = inject(CompositionsStore);
    private readonly appCatalog = inject(AppCatalogStore);

    protected readonly environmentOptions = ENVIRONMENT_OPTIONS;
    protected readonly selectedWorkflowId = signal<string | null>(null, {
        debugName: "compositionsPage.selectedWorkflowId",
    });
    protected readonly creating = signal(false, {
        debugName: "compositionsPage.creating",
    });
    protected readonly importOpen = signal(false, {
        debugName: "compositionsPage.importOpen",
    });
    protected readonly exportOpen = signal(false, {
        debugName: "compositionsPage.exportOpen",
    });
    protected readonly exportWorkflowId = signal<string | null>(null, {
        debugName: "compositionsPage.exportWorkflowId",
    });

    protected readonly selectedDefinition = computed<
        CompositionDefinition | undefined
    >(() => {
        const workflowId = this.selectedWorkflowId();
        if (!workflowId) {
            return undefined;
        }
        return this.store
            .compositions()
            .find((definition) => definition.workflowId === workflowId);
    });
    protected readonly summary = computed(() => {
        const total = this.store.compositions().length;
        const published = this.store.published()?.compositions.length ?? 0;
        return `${total} shared composition${total === 1 ? "" : "s"}, ${published} published to ${this.store.environment()}`;
    });

    constructor() {
        effect(
            () => {
                const savedWorkflowId = this.store.lastSavedWorkflowId();
                if (!savedWorkflowId) {
                    return;
                }
                untracked(() => {
                    this.creating.set(false);
                    this.selectedWorkflowId.set(savedWorkflowId);
                });
            },
            { debugName: "compositionsPage.followSavedWorkflow" },
        );
    }

    protected onEnvironmentChange(value: DsSelectValue): void {
        if (value === "preview" || value === "development") {
            this.store.setEnvironment(value as CompositionEnvironment);
        }
    }

    protected selectComposition(workflowId: string): void {
        this.creating.set(false);
        this.selectedWorkflowId.set(workflowId);
    }

    protected startCreate(): void {
        this.creating.set(true);
        this.selectedWorkflowId.set(null);
    }

    protected openImport(): void {
        this.importOpen.set(true);
    }

    protected onImportDialogOpenChange(open: boolean): void {
        this.importOpen.set(open);
    }

    protected onImportSubmitted(payload: {
        readonly document: unknown;
        readonly expectedRevision: number;
    }): void {
        this.importOpen.set(false);
        this.store.importComposition(
            payload.document,
            payload.expectedRevision,
        );
    }

    protected openExport(workflowId: string): void {
        if (!workflowId) {
            return;
        }
        this.exportWorkflowId.set(workflowId);
        this.exportOpen.set(true);
    }

    protected onExportDialogOpenChange(open: boolean): void {
        this.exportOpen.set(open);
        if (!open) {
            this.exportWorkflowId.set(null);
        }
    }

    protected appName(appId: string): string {
        return (
            this.appCatalog.apps().find((app) => app.id === appId)?.name ??
            appId
        );
    }

    protected publicationFor(workflowId: string) {
        return this.store.publicationFor(workflowId);
    }
}
