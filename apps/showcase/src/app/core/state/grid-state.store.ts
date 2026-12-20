import { DestroyRef, Service, inject, signal } from "@angular/core";
import {
    GridStateService,
    type GridStateSnapshot,
    type GridWidgetInstanceKey,
} from "@shared-state/shared-state";
import {
    EMPTY,
    Subject,
    catchError,
    concatMap,
    debounceTime,
    map,
    of,
    tap,
} from "rxjs";
import type { Observable } from "rxjs";
import { GridStatePersistence } from "./grid-state.persistence";

const SAVE_DEBOUNCE_MS = 300;

function toErrorMessage(error: unknown): string {
    return error instanceof Error
        ? error.message
        : "Grid state could not be saved.";
}

/**
 * Showcase host owner for persisted per-user grid state.
 * Loads snapshots during session initialization before workspace widgets
 * mount, connects the shared service persistence handler, and serializes
 * backend writes.
 */
@Service()
export class GridStateStore {
    private readonly persistence = inject(GridStatePersistence);
    private readonly shared = inject(GridStateService);
    private readonly destroyRef = inject(DestroyRef);
    private readonly saveRequests = new Subject<
        ReadonlyMap<string, GridStateSnapshot>
    >();
    private readonly loadErrorState = signal<string | null>(null, {
        debugName: "gridStateStore.loadError",
    });
    private readonly saveErrorState = signal<string | null>(null, {
        debugName: "gridStateStore.saveError",
    });
    private readonly loadedState = signal(false, {
        debugName: "gridStateStore.loaded",
    });

    readonly loadError = this.loadErrorState.asReadonly();
    readonly saveError = this.saveErrorState.asReadonly();
    readonly loaded = this.loadedState.asReadonly();

    constructor() {
        const disconnect = this.shared.connect({
            persist: (states) => this.saveRequests.next(states),
        });
        const subscription = this.saveRequests
            .pipe(
                debounceTime(SAVE_DEBOUNCE_MS),
                concatMap((states) =>
                    this.persistence.save(states).pipe(
                        tap({
                            next: () => {
                                this.saveErrorState.set(null);
                                this.shared.reportSaveError(null);
                            },
                            error: (error: unknown) => {
                                const message = toErrorMessage(error);
                                this.saveErrorState.set(message);
                                this.shared.reportSaveError(message);
                            },
                        }),
                        catchError(() => EMPTY),
                    ),
                ),
            )
            .subscribe();
        this.destroyRef.onDestroy(() => {
            disconnect();
            subscription.unsubscribe();
            this.saveRequests.complete();
        });
    }

    /**
     * Loads and hydrates persisted grid state. Errors are exposed and do not
     * block the shell, so widgets fall back to column defaults.
     */
    load(): Observable<void> {
        return this.persistence.load().pipe(
            tap({
                next: (states) => {
                    this.shared.hydrate(states);
                    this.loadErrorState.set(null);
                    this.loadedState.set(true);
                },
            }),
            map(() => undefined),
            catchError((error: unknown) => {
                this.loadErrorState.set(toErrorMessage(error));
                this.shared.hydrate(new Map());
                this.loadedState.set(true);
                return of(undefined);
            }),
        );
    }

    /**
     * Removes all grid state for a widget instance when it is deleted.
     */
    removeWidget(instance: GridWidgetInstanceKey): void {
        this.shared.removeWidgetStates(instance);
    }

    /**
     * Clears session grid state on logout.
     */
    reset(): void {
        this.shared.reset();
        this.loadErrorState.set(null);
        this.saveErrorState.set(null);
        this.loadedState.set(false);
    }
}
