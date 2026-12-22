import { HttpErrorResponse } from "@angular/common/http";
import {
    DestroyRef,
    Injectable,
    computed,
    inject,
    signal,
} from "@angular/core";
import { rxResource } from "@angular/core/rxjs-interop";
import {
    EMPTY,
    Subject,
    catchError,
    concatMap,
    finalize,
    tap,
} from "rxjs";
import type { Observable } from "rxjs";
import type { AppCardItem } from "../../models/app-card.model";
import { catalogAppToCard } from "../../models/app-card.model";
import type {
    AppEditorValue,
    CatalogApp,
    CatalogWorkspaceInput,
} from "../../models/catalog-app.model";
import { AppCatalogPersistence } from "./app-catalog.persistence";

type CatalogMutation =
    | { readonly kind: "createApp"; readonly value: AppEditorValue }
    | {
          readonly kind: "updateApp";
          readonly appId: string;
          readonly value: AppEditorValue;
      }
    | { readonly kind: "deleteApp"; readonly appId: string }
    | {
          readonly kind: "createWorkspace";
          readonly appId: string;
          readonly value: CatalogWorkspaceInput;
      }
    | {
          readonly kind: "updateWorkspace";
          readonly appId: string;
          readonly workspaceKey: string;
          readonly value: CatalogWorkspaceInput;
      }
    | {
          readonly kind: "deleteWorkspace";
          readonly appId: string;
          readonly workspaceKey: string;
      };

function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === "object" && value !== null && !Array.isArray(value);
}

function toErrorMessage(error: unknown): string {
    if (error instanceof HttpErrorResponse) {
        if (isRecord(error.error) && typeof error.error["error"] === "string") {
            return error.error["error"];
        }
        return `Request failed with status ${error.status}.`;
    }
    return error instanceof Error
        ? error.message
        : "The app catalog could not be saved.";
}

/**
 * Route-scoped shared app and workspace catalog state.
 * Loads the backend catalog, applies admin mutations through intent methods,
 * and keeps local state in sync with validated server responses.
 */
@Injectable()
export class AppCatalogStore {
    private readonly persistence = inject(AppCatalogPersistence);
    private readonly destroyRef = inject(DestroyRef);
    private readonly persisted = rxResource({
        stream: () => this.persistence.load(),
        debugName: "appCatalog.persisted",
    });
    private readonly appsOverride = signal<readonly CatalogApp[] | null>(null, {
        debugName: "appCatalog.appsOverride",
    });
    private readonly pending = signal(0, {
        debugName: "appCatalog.pending",
    });
    private readonly saveErrorState = signal<string | null>(null, {
        debugName: "appCatalog.saveError",
    });
    private readonly mutations = new Subject<CatalogMutation>();

    readonly apps = computed(
        () => this.appsOverride() ?? this.persisted.value() ?? [],
        { debugName: "appCatalog.apps" },
    );
    readonly cards = computed<readonly AppCardItem[]>(
        () => this.apps().map((app) => catalogAppToCard(app)),
        { debugName: "appCatalog.cards" },
    );
    readonly loaded = computed(
        () => this.appsOverride() !== null || this.persisted.value() !== undefined,
        { debugName: "appCatalog.loaded" },
    );
    readonly loading = this.persisted.isLoading;
    readonly loadError = this.persisted.error;
    readonly saveError = this.saveErrorState.asReadonly();
    readonly saving = computed(() => this.pending() > 0, {
        debugName: "appCatalog.saving",
    });

    constructor() {
        this.mutations
            .pipe(
                concatMap((mutation) =>
                    this.execute(mutation).pipe(
                        tap({
                            next: () => this.saveErrorState.set(null),
                            error: (error: unknown) =>
                                this.saveErrorState.set(toErrorMessage(error)),
                        }),
                        catchError(() => EMPTY),
                        finalize(() =>
                            this.pending.update((count) =>
                                Math.max(0, count - 1),
                            ),
                        ),
                    ),
                ),
            )
            .subscribe();
        this.destroyRef.onDestroy(() => this.mutations.complete());
    }

    createApp(value: AppEditorValue): void {
        this.enqueue({ kind: "createApp", value });
    }

    updateApp(appId: string, value: AppEditorValue): void {
        this.enqueue({ kind: "updateApp", appId, value });
    }

    deleteApp(appId: string): void {
        this.enqueue({ kind: "deleteApp", appId });
    }

    createWorkspace(appId: string, value: CatalogWorkspaceInput): void {
        this.enqueue({ kind: "createWorkspace", appId, value });
    }

    updateWorkspace(
        appId: string,
        workspaceKey: string,
        value: CatalogWorkspaceInput,
    ): void {
        this.enqueue({ kind: "updateWorkspace", appId, workspaceKey, value });
    }

    deleteWorkspace(appId: string, workspaceKey: string): void {
        this.enqueue({ kind: "deleteWorkspace", appId, workspaceKey });
    }

    reload(): void {
        this.appsOverride.set(null);
        this.saveErrorState.set(null);
        this.persisted.reload();
    }

    private enqueue(mutation: CatalogMutation): void {
        this.saveErrorState.set(null);
        this.pending.update((count) => count + 1);
        this.mutations.next(mutation);
    }

    private execute(mutation: CatalogMutation): Observable<unknown> {
        switch (mutation.kind) {
            case "createApp":
                return this.persistence
                    .createApp(mutation.value)
                    .pipe(
                        tap((created) =>
                            this.setApps([...this.apps(), created]),
                        ),
                    );
            case "updateApp":
                return this.persistence
                    .updateApp(mutation.appId, mutation.value)
                    .pipe(
                        tap((updated) =>
                            this.setApps(
                                this.apps().map((app) =>
                                    app.id === updated.id ? updated : app,
                                ),
                            ),
                        ),
                    );
            case "deleteApp":
                return this.persistence.deleteApp(mutation.appId).pipe(
                    tap(() =>
                        this.setApps(
                            this.apps().filter(
                                (app) => app.id !== mutation.appId,
                            ),
                        ),
                    ),
                );
            case "createWorkspace":
                return this.persistence
                    .createWorkspace(mutation.appId, mutation.value)
                    .pipe(
                        tap((workspace) =>
                            this.setApps(
                                this.apps().map((app) =>
                                    app.id === mutation.appId
                                        ? {
                                              ...app,
                                              workspaces: [
                                                  ...app.workspaces,
                                                  workspace,
                                              ],
                                          }
                                        : app,
                                ),
                            ),
                        ),
                    );
            case "updateWorkspace":
                return this.persistence
                    .updateWorkspace(
                        mutation.appId,
                        mutation.workspaceKey,
                        mutation.value,
                    )
                    .pipe(
                        tap((workspace) =>
                            this.setApps(
                                this.apps().map((app) =>
                                    app.id === mutation.appId
                                        ? {
                                              ...app,
                                              workspaces: app.workspaces.map(
                                                  (item) =>
                                                      item.key ===
                                                      workspace.key
                                                          ? workspace
                                                          : item,
                                              ),
                                          }
                                        : app,
                                ),
                            ),
                        ),
                    );
            case "deleteWorkspace":
                return this.persistence
                    .deleteWorkspace(mutation.appId, mutation.workspaceKey)
                    .pipe(
                        tap(() =>
                            this.setApps(
                                this.apps().map((app) =>
                                    app.id === mutation.appId
                                        ? {
                                              ...app,
                                              workspaces:
                                                  app.workspaces.filter(
                                                      (item) =>
                                                          item.key !==
                                                          mutation.workspaceKey,
                                                  ),
                                          }
                                        : app,
                                ),
                            ),
                        ),
                    );
        }
    }

    private setApps(apps: readonly CatalogApp[]): void {
        this.appsOverride.set(apps);
    }
}
