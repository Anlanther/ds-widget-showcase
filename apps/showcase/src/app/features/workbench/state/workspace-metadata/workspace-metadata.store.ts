import { Injectable, computed, inject, resource, signal } from "@angular/core";
import { WORKSPACE_DEFAULT_BADGE_VARIANT } from "../../constants/workspace-editor.constants";
import type { WorkspaceMetadata } from "../../models/workbench.model";
import { WorkspaceMetadataPersistence } from "./workspace-metadata.persistence";

function toErrorMessage(error: unknown): string {
    return error instanceof Error
        ? error.message
        : "Workspace metadata could not be saved.";
}

function normalizeMetadata(
    metadata: WorkspaceMetadata,
): WorkspaceMetadata | undefined {
    const label = metadata.label.trim();
    const icon = metadata.icon.trim();
    if (!label || !icon) {
        return undefined;
    }
    const normalized: WorkspaceMetadata = {
        label,
        icon,
        description: metadata.description.trim(),
    };
    const badge = metadata.badge?.trim();
    if (badge) {
        return {
            ...normalized,
            badge,
            badgeVariant:
                metadata.badgeVariant ?? WORKSPACE_DEFAULT_BADGE_VARIANT,
        };
    }
    return normalized;
}

/**
 * Route-scoped workspace metadata overrides.
 * Saved workspace metadata loads from the backend, overlays the seeded or app-tab workspace,
 * and persists through intent methods.
 */
@Injectable()
export class WorkspaceMetadataStore {
    private readonly persistence = inject(WorkspaceMetadataPersistence);
    private readonly persisted = resource({
        loader: () => this.persistence.load(),
        debugName: "workspaceMetadata.persisted",
    });
    private readonly edited = signal<ReadonlyMap<string, WorkspaceMetadata>>(
        new Map(),
        { debugName: "workspaceMetadata.edited" },
    );
    private readonly saveErrorState = signal<string | null>(null, {
        debugName: "workspaceMetadata.saveError",
    });
    private saveChain: Promise<void> = Promise.resolve();
    private readonly metadata = computed(
        () => {
            const merged = new Map(this.persisted.value() ?? []);
            for (const [workspaceId, value] of this.edited()) {
                merged.set(workspaceId, value);
            }
            return merged;
        },
        { debugName: "workspaceMetadata.metadata" },
    );

    readonly workspaceMetadata = this.metadata;
    readonly loading = this.persisted.isLoading;
    readonly loadError = this.persisted.error;
    readonly saveError = this.saveErrorState.asReadonly();

    updateWorkspaceMetadata(
        workspaceId: string,
        metadata: WorkspaceMetadata,
    ): WorkspaceMetadata | undefined {
        const normalized = normalizeMetadata(metadata);
        if (!workspaceId || !normalized) {
            return undefined;
        }
        this.edited.update((current) => {
            const next = new Map(current);
            next.set(workspaceId, normalized);
            return next;
        });
        this.persist(this.metadata());
        return normalized;
    }

    private persist(
        metadataByWorkspace: ReadonlyMap<string, WorkspaceMetadata>,
    ): void {
        this.saveChain = this.saveChain
            .catch(() => undefined)
            .then(async () => {
                try {
                    await this.persistence.save(metadataByWorkspace);
                    this.saveErrorState.set(null);
                } catch (error: unknown) {
                    this.saveErrorState.set(toErrorMessage(error));
                }
            });
    }
}
