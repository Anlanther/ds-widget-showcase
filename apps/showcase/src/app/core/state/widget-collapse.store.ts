import { DestroyRef, Service, inject, signal } from "@angular/core";
import type { Signal } from "@angular/core";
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
import { WidgetCollapsePersistence } from "./widget-collapse.persistence";

const SAVE_DEBOUNCE_MS = 300;

function toErrorMessage(error: unknown): string {
    return error instanceof Error
        ? error.message
        : "Widget collapse preferences could not be saved.";
}

/**
 * Showcase host owner for per-user collapsed widget types.
 * Collapse is keyed by stable widget type ID so every placement of the same
 * type shares the collapsed state across apps and workspaces.
 */
@Service()
export class WidgetCollapseStore {
    private readonly persistence = inject(WidgetCollapsePersistence);
    private readonly destroyRef = inject(DestroyRef);
    private readonly saveRequests = new Subject<ReadonlyMap<string, boolean>>();
    private readonly statesState = signal<ReadonlyMap<string, boolean>>(
        new Map(),
        { debugName: "widgetCollapse.states" },
    );
    private readonly loadErrorState = signal<string | null>(null, {
        debugName: "widgetCollapse.loadError",
    });
    private readonly saveErrorState = signal<string | null>(null, {
        debugName: "widgetCollapse.saveError",
    });
    private readonly loadedState = signal(false, {
        debugName: "widgetCollapse.loaded",
    });

    readonly collapsedTypes: Signal<ReadonlyMap<string, boolean>> =
        this.statesState.asReadonly();
    readonly loadError = this.loadErrorState.asReadonly();
    readonly saveError = this.saveErrorState.asReadonly();
    readonly loaded = this.loadedState.asReadonly();

    constructor() {
        const subscription = this.saveRequests
            .pipe(
                debounceTime(SAVE_DEBOUNCE_MS),
                concatMap((collapsed) =>
                    this.persistence.save(collapsed).pipe(
                        tap({
                            next: () => this.saveErrorState.set(null),
                            error: (error: unknown) =>
                                this.saveErrorState.set(
                                    toErrorMessage(error),
                                ),
                        }),
                        catchError(() => EMPTY),
                    ),
                ),
            )
            .subscribe();
        this.destroyRef.onDestroy(() => {
            subscription.unsubscribe();
            this.saveRequests.complete();
        });
    }

    /**
     * Loads persisted collapsed widget types. Errors are exposed and do not
     * block the shell, so widgets fall back to expanded.
     */
    load(): Observable<void> {
        return this.persistence.load().pipe(
            tap({
                next: (collapsed) => {
                    this.statesState.set(collapsed);
                    this.loadErrorState.set(null);
                    this.loadedState.set(true);
                },
            }),
            map(() => undefined),
            catchError((error: unknown) => {
                this.loadErrorState.set(toErrorMessage(error));
                this.statesState.set(new Map());
                this.loadedState.set(true);
                return of(undefined);
            }),
        );
    }

    /**
     * Reads the collapsed state for a widget type. Call inside a computed or
     * effect to stay reactive.
     */
    isCollapsed(widgetType: string): boolean {
        return this.statesState().get(widgetType) === true;
    }

    /**
     * Sets one widget type as collapsed or expanded and queues a save.
     */
    setCollapsed(widgetType: string, collapsed: boolean): void {
        const current = this.statesState();
        const next = new Map(current);
        if (collapsed) {
            if (current.get(widgetType) === true) {
                return;
            }
            next.set(widgetType, true);
        } else {
            if (!current.has(widgetType)) {
                return;
            }
            next.delete(widgetType);
        }
        this.statesState.set(next);
        this.saveRequests.next(next);
    }

    /**
     * Toggles the collapsed state for one widget type and queues a save.
     */
    toggle(widgetType: string): void {
        this.setCollapsed(widgetType, !this.isCollapsed(widgetType));
    }

    /**
     * Clears session collapse preferences on logout.
     */
    reset(): void {
        this.statesState.set(new Map());
        this.loadErrorState.set(null);
        this.saveErrorState.set(null);
        this.loadedState.set(false);
    }
}
