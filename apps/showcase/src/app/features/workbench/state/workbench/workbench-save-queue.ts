import type { DestroyRef } from "@angular/core";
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
import type { Observable } from "rxjs";
import type { WorkspaceWidget } from "../../models/workbench.model";

const SAVE_DEBOUNCE_MS = 250;

export interface WorkbenchSaveQueueOptions {
    readonly takeSnapshot: () => ReadonlyMap<
        string,
        readonly WorkspaceWidget[]
    >;
    readonly save: (
        snapshot: ReadonlyMap<string, readonly WorkspaceWidget[]>,
    ) => Observable<unknown>;
    readonly onSaved: () => void;
    readonly onError: (error: unknown) => void;
}

export class WorkbenchSaveQueue {
    private readonly saveRequests = new Subject<boolean>();
    private pendingSave = false;

    constructor(
        destroyRef: DestroyRef,
        private readonly options: WorkbenchSaveQueueOptions,
    ) {
        this.saveRequests
            .pipe(
                switchMap((immediate) =>
                    timer(immediate ? 0 : SAVE_DEBOUNCE_MS).pipe(
                        map(() => {
                            this.pendingSave = false;
                            return this.options.takeSnapshot();
                        }),
                    ),
                ),
                concatMap((snapshot) =>
                    this.options.save(snapshot).pipe(
                        tap({
                            next: () => this.options.onSaved(),
                            error: (error: unknown) =>
                                this.options.onError(error),
                        }),
                        catchError(() => EMPTY),
                    ),
                ),
            )
            .subscribe();
        destroyRef.onDestroy(() => {
            if (this.pendingSave) {
                this.saveRequests.next(true);
            }
            this.saveRequests.complete();
        });
    }

    notifyChanged(): void {
        this.pendingSave = true;
        this.saveRequests.next(false);
    }
}
