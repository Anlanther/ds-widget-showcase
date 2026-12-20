import { computed, signal } from "@angular/core";
import { Subscription } from "rxjs";
import type { Observable } from "rxjs";

export interface GridEditChange<TData = unknown> {
    readonly rowId: string;
    readonly colId: string;
    readonly field: string;
    readonly oldValue: unknown;
    readonly newValue: unknown;
    readonly originalRow: TData;
}

export interface GridEditRecord<TData = unknown> {
    readonly rowId: string;
    readonly colId: string;
    readonly field: string;
    readonly oldValue: unknown;
    readonly newValue: unknown;
    readonly data: TData;
}

export interface GridEditBulkRecord<TData = unknown> {
    readonly rowId: string;
    readonly colId: string;
    readonly field: string;
    readonly data: TData;
    readonly newValue: unknown;
}

export interface GridEditControllerOptions<TData = unknown> {
    readonly saveChanges: (
        changes: readonly GridEditChange<TData>[],
    ) => Observable<unknown>;
    readonly onRevert: (rows: readonly TData[]) => void;
    readonly onSaved?: (result: unknown) => void;
    readonly onSaveError?: (message: string) => void;
    readonly validate?: (change: GridEditChange<TData>) => string | null;
}

function toErrorMessage(error: unknown): string {
    return error instanceof Error
        ? error.message
        : "Changes could not be saved.";
}

function changeKey(rowId: string, colId: string): string {
    return `${rowId}::${colId}`;
}

/**
 * Per-grid edit controller with optimistic display and all-or-nothing save.
 * The widget owns the grid and toolbar; this controller owns pending changes,
 * validation, saving state, and failure revert.
 */
export class GridEditController<TData = unknown> {
    private readonly pendingState = signal<
        ReadonlyMap<string, GridEditChange<TData>>
    >(new Map(), { debugName: "gridEdit.pending" });
    private readonly originalRows = new Map<string, TData>();
    private readonly savingState = signal(false, {
        debugName: "gridEdit.saving",
    });
    private readonly saveErrorState = signal<string | null>(null, {
        debugName: "gridEdit.saveError",
    });
    private readonly cellErrorsState = signal<ReadonlyMap<string, string>>(
        new Map(),
        { debugName: "gridEdit.cellErrors" },
    );
    private saveSubscription: Subscription | undefined;

    readonly pendingEdits = computed(() =>
        Array.from(this.pendingState().values()),
    );
    readonly pendingCount = computed(() => this.pendingState().size);
    readonly dirty = computed(() => this.pendingState().size > 0);
    readonly saving = this.savingState.asReadonly();
    readonly saveError = this.saveErrorState.asReadonly();
    readonly cellErrors = this.cellErrorsState.asReadonly();

    constructor(private readonly options: GridEditControllerOptions<TData>) {}

    cellError(rowId: string, colId: string): string | undefined {
        return this.cellErrorsState().get(changeKey(rowId, colId));
    }

    hasPending(rowId: string, colId: string): boolean {
        return this.pendingState().has(changeKey(rowId, colId));
    }

    /**
     * Records a single cell edit performed through the grid or a bulk action.
     */
    recordEdit(record: GridEditRecord<TData>): void {
        if (Object.is(record.oldValue, record.newValue)) {
            return;
        }
        const key = changeKey(record.rowId, record.colId);
        const existingOriginal = this.originalRows.get(record.rowId);
        if (
            existingOriginal &&
            Object.is(
                record.newValue,
                (existingOriginal as Record<string, unknown>)[record.field],
            )
        ) {
            if (this.pendingState().has(key)) {
                this.pendingState.update((current) => {
                    const next = new Map(current);
                    next.delete(key);
                    return next;
                });
                if (
                    !Array.from(this.pendingState().values()).some(
                        (change) => change.rowId === record.rowId,
                    )
                ) {
                    this.originalRows.delete(record.rowId);
                }
            }
            this.clearCellError(key);
            return;
        }
        if (!existingOriginal) {
            const originalRow = {
                ...record.data,
                [record.field]: record.oldValue,
            } as TData;
            this.originalRows.set(record.rowId, originalRow);
        }
        const originalRow = this.originalRows.get(record.rowId) as TData;
        this.pendingState.update((current) => {
            const next = new Map(current);
            next.set(key, {
                rowId: record.rowId,
                colId: record.colId,
                field: record.field,
                oldValue: record.oldValue,
                newValue: record.newValue,
                originalRow,
            });
            return next;
        });
        this.clearCellError(key);
    }

    /**
     * Records bulk edits for a specific column across multiple rows.
     */
    recordBulkEdit(records: readonly GridEditBulkRecord<TData>[]): void {
        for (const record of records) {
            const oldValue = (record.data as Record<string, unknown>)[
                record.field
            ];
            this.recordEdit({
                rowId: record.rowId,
                colId: record.colId,
                field: record.field,
                oldValue,
                newValue: record.newValue,
                data: record.data,
            });
        }
    }

    /**
     * Validates pending changes before saving. Returns false when errors exist.
     */
    validateAll(): boolean {
        const errors = new Map<string, string>();
        const validator = this.options.validate;
        for (const change of this.pendingState().values()) {
            const error = validator?.(change) ?? null;
            if (error) {
                errors.set(changeKey(change.rowId, change.colId), error);
            }
        }
        this.cellErrorsState.set(errors);
        return errors.size === 0;
    }

    /**
     * Saves all pending changes atomically. On failure, reverts the grid rows
     * through the widget-provided revert callback and clears pending changes.
     */
    save(): void {
        if (this.savingState() || this.pendingState().size === 0) {
            return;
        }
        if (!this.validateAll()) {
            this.saveErrorState.set("Fix validation errors before saving.");
            return;
        }
        const changes = this.pendingEdits();
        this.savingState.set(true);
        this.saveErrorState.set(null);
        this.saveSubscription?.unsubscribe();
        this.saveSubscription = this.options.saveChanges(changes).subscribe({
            next: (result) => {
                this.savingState.set(false);
                this.pendingState.set(new Map());
                this.originalRows.clear();
                this.cellErrorsState.set(new Map());
                this.saveErrorState.set(null);
                this.options.onSaved?.(result);
            },
            error: (error: unknown) => {
                const message = toErrorMessage(error);
                const originalRows = Array.from(this.originalRows.values());
                this.savingState.set(false);
                this.pendingState.set(new Map());
                this.originalRows.clear();
                this.saveErrorState.set(message);
                this.options.onRevert(originalRows);
                this.options.onSaveError?.(message);
            },
        });
    }

    /**
     * Discards pending changes and reverts the grid to the committed rows.
     */
    revert(): void {
        if (this.pendingState().size === 0) {
            return;
        }
        const originalRows = Array.from(this.originalRows.values());
        this.pendingState.set(new Map());
        this.originalRows.clear();
        this.cellErrorsState.set(new Map());
        this.saveErrorState.set(null);
        this.options.onRevert(originalRows);
    }

    dispose(): void {
        this.saveSubscription?.unsubscribe();
    }

    private clearCellError(key: string): void {
        this.cellErrorsState.update((current) => {
            if (!current.has(key)) {
                return current;
            }
            const next = new Map(current);
            next.delete(key);
            return next;
        });
    }
}
