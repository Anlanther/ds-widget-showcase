import {
    DestroyRef,
    Injectable,
    computed,
    inject,
    signal,
} from "@angular/core";
import type { Signal } from "@angular/core";
import { rxResource } from "@angular/core/rxjs-interop";
import type { WidgetMetadata } from "@shared-state/shared-state";
import {
    EMPTY,
    Subject,
    catchError,
    concatMap,
    map,
    switchMap,
    tap,
    timer,
} from "rxjs";
import { WidgetCatalog } from "../../../../core/federation/widget-catalog";
import type {
    WidgetEditorValue,
    WidgetInstanceMetadata,
    WidgetLayout,
    WidgetSize,
    WorkspaceWidget,
} from "../../models/workbench.model";
import {
    clampWidgetSize,
    createWidgetUuid,
    findAvailableLayout,
    normalizeWidgetLayout,
} from "./widget-layout";
import { WorkbenchPersistence } from "./workbench.persistence";

const SAVE_DEBOUNCE_MS = 250;

function toErrorMessage(error: unknown): string {
    return error instanceof Error
        ? error.message
        : "Workspace widgets could not be saved.";
}

function toInstanceMetadata(
    source: Pick<WidgetInstanceMetadata, "name" | "description" | "tags">,
    uuid: string = createWidgetUuid(),
): WidgetInstanceMetadata {
    return {
        uuid,
        name: source.name,
        description: source.description,
        tags: [...source.tags],
    };
}

function sameLayout(first: WidgetLayout, second: WidgetLayout): boolean {
    return (
        first.x === second.x &&
        first.y === second.y &&
        first.cols === second.cols &&
        first.rows === second.rows
    );
}

/**
 * Feature state for workspace widget instances: metadata, placement, and size.
 * Persisted widgets load from the backend, local edits overlay them for the route
 * session, and edits save back through a debounced, serialized RxJS stream.
 */
@Injectable()
export class WorkbenchStore {
    private readonly catalog = inject(WidgetCatalog);
    private readonly persistence = inject(WorkbenchPersistence);
    private readonly destroyRef = inject(DestroyRef);
    private readonly persistedWidgets = rxResource({
        stream: () => this.persistence.load(),
        debugName: "workbench.persistedWidgets",
    });
    private readonly editedWidgets = signal<
        ReadonlyMap<string, readonly WorkspaceWidget[]>
    >(new Map(), {
        debugName: "workbench.editedWidgets",
    });
    private readonly removedWorkspaces = signal<ReadonlySet<string>>(
        new Set(),
        { debugName: "workbench.removedWorkspaces" },
    );
    private readonly saveErrorState = signal<string | null>(null, {
        debugName: "workbench.saveError",
    });
    private readonly widgets = computed(
        () => {
            const removed = this.removedWorkspaces();
            const merged = new Map<string, readonly WorkspaceWidget[]>();
            for (const [
                workspaceId,
                workspaceWidgets,
            ] of this.persistedWidgets.value() ?? []) {
                if (!removed.has(workspaceId)) {
                    merged.set(workspaceId, workspaceWidgets);
                }
            }
            for (const [
                workspaceId,
                workspaceWidgets,
            ] of this.editedWidgets()) {
                if (!removed.has(workspaceId)) {
                    merged.set(workspaceId, workspaceWidgets);
                }
            }
            return merged;
        },
        { debugName: "workbench.widgets" },
    );
    private readonly saveRequests = new Subject<boolean>();
    private pendingSave = false;

    readonly workspaceWidgets = this.widgets;
    readonly loading = this.persistedWidgets.isLoading;
    readonly loadError = this.persistedWidgets.error;
    readonly saveError = this.saveErrorState.asReadonly();

    constructor() {
        this.saveRequests
            .pipe(
                switchMap((immediate) =>
                    timer(immediate ? 0 : SAVE_DEBOUNCE_MS).pipe(
                        map(() => this.takeSaveSnapshot()),
                    ),
                ),
                concatMap((snapshot) =>
                    this.persistence.save(snapshot).pipe(
                        tap({
                            next: () => this.saveErrorState.set(null),
                            error: (error: unknown) =>
                                this.saveErrorState.set(toErrorMessage(error)),
                        }),
                        catchError(() => EMPTY),
                    ),
                ),
            )
            .subscribe();
        this.destroyRef.onDestroy(() => {
            if (this.pendingSave) {
                this.saveRequests.next(true);
            }
            this.saveRequests.complete();
        });
    }

    selectWorkspaceWidgets(
        workspaceId: Signal<string>,
    ): Signal<readonly WorkspaceWidget[]> {
        return computed(() => this.widgets().get(workspaceId()) ?? [], {
            debugName: "workbench.workspaceWidgets",
        });
    }

    removeWorkspace(workspaceId: string): void {
        this.editedWidgets.update((current) => {
            if (!current.has(workspaceId)) {
                return current;
            }
            const next = new Map(current);
            next.delete(workspaceId);
            return next;
        });
        this.removedWorkspaces.update((current) => {
            if (current.has(workspaceId)) {
                return current;
            }
            const next = new Set(current);
            next.add(workspaceId);
            return next;
        });
    }

    addWidget(
        workspaceId: string,
        value: WidgetEditorValue,
    ): WorkspaceWidget | undefined {
        const entry = this.catalog.entryFor(value.type);
        if (!entry) {
            return undefined;
        }
        return this.appendWidget(
            workspaceId,
            {
                type: value.type,
                metadata: toInstanceMetadata(
                    value.metadata,
                    value.metadata.uuid || createWidgetUuid(),
                ),
                icon: entry.metadata.icon,
                iconTone: entry.metadata.iconTone,
            },
            value.size,
        );
    }

    addWidgetFromDefinition(
        workspaceId: string,
        definition: WidgetMetadata,
    ): WorkspaceWidget | undefined {
        if (!this.catalog.entryFor(definition.type)) {
            return undefined;
        }
        return this.appendWidget(
            workspaceId,
            {
                type: definition.type,
                metadata: toInstanceMetadata(definition),
                icon: definition.icon,
                iconTone: definition.iconTone,
            },
            clampWidgetSize({
                cols: definition.defaultCols,
                rows: definition.defaultRows,
            }),
        );
    }

    ensureWidgetFromDefinition(
        workspaceId: string,
        definition: WidgetMetadata,
    ): WorkspaceWidget | undefined {
        const existing = (this.widgets().get(workspaceId) ?? []).find(
            (widget) => widget.type === definition.type,
        );
        return (
            existing ?? this.addWidgetFromDefinition(workspaceId, definition)
        );
    }

    removeWidget(
        workspaceId: string,
        uuid: string,
    ): WorkspaceWidget | undefined {
        const widgets = this.widgets().get(workspaceId);
        const removed = widgets?.find(
            (widget) => widget.metadata.uuid === uuid,
        );
        if (!widgets || !removed) {
            return undefined;
        }
        this.setWorkspaceWidgets(
            workspaceId,
            widgets.filter((widget) => widget.metadata.uuid !== uuid),
        );
        return removed;
    }

    updateWidget(
        workspaceId: string,
        uuid: string,
        value: WidgetEditorValue,
    ): WorkspaceWidget | undefined {
        return this.replaceWidget(workspaceId, uuid, (existing, widgets) => {
            const metadata = toInstanceMetadata(value.metadata, uuid);
            const sizeChanged =
                existing.layout.cols !== value.size.cols ||
                existing.layout.rows !== value.size.rows;
            const layout = sizeChanged
                ? findAvailableLayout(
                      widgets
                          .filter((widget) => widget.metadata.uuid !== uuid)
                          .map((widget) => widget.layout),
                      value.size,
                      { x: existing.layout.x, y: existing.layout.y },
                  )
                : existing.layout;
            return { ...existing, metadata, layout };
        });
    }

    updateLayout(
        workspaceId: string,
        uuid: string,
        layout: WidgetLayout,
    ): void {
        this.replaceWidget(workspaceId, uuid, (existing) => {
            const normalized = normalizeWidgetLayout(layout);
            if (sameLayout(existing.layout, normalized)) {
                return undefined;
            }
            return { ...existing, layout: normalized };
        });
    }

    private appendWidget(
        workspaceId: string,
        widget: Omit<WorkspaceWidget, "layout">,
        size: WidgetSize,
    ): WorkspaceWidget {
        const widgets = this.widgets().get(workspaceId) ?? [];
        const created: WorkspaceWidget = {
            ...widget,
            layout: findAvailableLayout(
                widgets.map((item) => item.layout),
                size,
            ),
        };
        this.setWorkspaceWidgets(workspaceId, [...widgets, created]);
        return created;
    }

    private replaceWidget(
        workspaceId: string,
        uuid: string,
        update: (
            widget: WorkspaceWidget,
            widgets: readonly WorkspaceWidget[],
        ) => WorkspaceWidget | undefined,
    ): WorkspaceWidget | undefined {
        const widgets = this.widgets().get(workspaceId);
        const existing = widgets?.find(
            (widget) => widget.metadata.uuid === uuid,
        );
        if (!widgets || !existing) {
            return undefined;
        }
        const updated = update(existing, widgets);
        if (!updated) {
            return undefined;
        }
        this.setWorkspaceWidgets(
            workspaceId,
            widgets.map((widget) =>
                widget.metadata.uuid === uuid ? updated : widget,
            ),
        );
        return updated;
    }

    private setWorkspaceWidgets(
        workspaceId: string,
        widgets: readonly WorkspaceWidget[],
    ): void {
        this.editedWidgets.update((current) => {
            const next = new Map(current);
            next.set(workspaceId, widgets);
            return next;
        });
        this.pendingSave = true;
        this.saveRequests.next(false);
    }

    private takeSaveSnapshot(): ReadonlyMap<
        string,
        readonly WorkspaceWidget[]
    > {
        this.pendingSave = false;
        return this.widgets();
    }
}
