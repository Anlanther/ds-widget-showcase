import { DestroyRef, Service, inject, signal } from "@angular/core";
import {
    WidgetStateService,
    type WidgetInstanceStateKey,
    type WidgetStateSnapshot,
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
import { WidgetStatePersistence } from "./widget-state.persistence";

const SAVE_DEBOUNCE_MS = 300;

function toErrorMessage(error: unknown): string {
    return error instanceof Error
        ? error.message
        : "Widget state could not be saved.";
}

/**
 * Showcase host owner for persisted per-user widget state.
 * Loads snapshots during session initialization before workspace widgets
 * mount, connects the shared service persistence handler, and serializes
 * backend writes.
 */
@Service()
export class WidgetStateStore {
    private readonly persistence = inject(WidgetStatePersistence);
    private readonly shared = inject(WidgetStateService);
    private readonly destroyRef = inject(DestroyRef);
    private readonly saveRequests = new Subject<
        ReadonlyMap<string, WidgetStateSnapshot>
    >();
    private readonly loadErrorState = signal<string | null>(null, {
        debugName: "widgetStateStore.loadError",
    });
    private readonly saveErrorState = signal<string | null>(null, {
        debugName: "widgetStateStore.saveError",
    });
    private readonly loadedState = signal(false, {
        debugName: "widgetStateStore.loaded",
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
     * Loads and hydrates persisted widget state. Errors are exposed and do not
     * block the shell, so widgets fall back to defaults and host seeds.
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
     * Removes all persisted state for a widget instance when it is deleted.
     */
    removeWidget(instance: WidgetInstanceStateKey): void {
        this.shared.removeWidgetStates(instance);
    }

    /**
     * Removes all persisted widget state slices belonging to a deleted workspace.
     */
    removeWorkspace(workspaceId: string): void {
        const encoded = encodeURIComponent(workspaceId);
        const keys = [...this.shared.states().keys()].filter(
            (key) => key.split(":")[1] === encoded,
        );
        for (const key of keys) {
            this.shared.removeState(key);
        }
    }

    /**
     * Clears session widget state on logout.
     */
    reset(): void {
        this.shared.reset();
        this.loadErrorState.set(null);
        this.saveErrorState.set(null);
        this.loadedState.set(false);
    }
}
