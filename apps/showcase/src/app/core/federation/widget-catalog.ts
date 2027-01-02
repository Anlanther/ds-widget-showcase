import { HttpClient } from "@angular/common/http";
import { Service, computed, inject, resource } from "@angular/core";
import { loadRemote } from "@module-federation/enhanced/runtime";
import { isWidgetMetadata } from "@shared-state/shared-state";
import type { WidgetMetadata } from "@shared-state/shared-state";
import { firstValueFrom } from "rxjs";
import { getRuntimeConfig, isAllowedRemoteUrl } from "../config/runtime-config";
import { parseDeployedCatalogueSnapshot } from "./deployed-widget-catalogue";
import {
    invalidateRemoteManifest,
    loadRemoteManifest,
    registerCatalogueRemotes,
} from "./remote-manifest";
import { loadManifestWidgetGrouping } from "./widget-grouping";
import { WIDGET_METADATA_EXPOSE } from "./widget-remote.constants";
import type {
    WidgetCatalogData,
    WidgetCatalogEntry,
    WidgetCatalogFailure,
} from "./widget-catalog.model";

interface RemoteMetadataModule {
    readonly default?: unknown;
}

interface RemoteMetadataResult {
    readonly container: string;
    readonly metadata?: WidgetMetadata;
    readonly failure?: string;
}

@Service()
export class WidgetCatalog {
    private readonly http = inject(HttpClient);
    private readonly catalog = resource({
        loader: () => this.loadCatalog(),
        debugName: "widgetCatalog.resource",
    });

    readonly data = computed(() => this.catalog.value(), {
        debugName: "widgetCatalog.data",
    });
    readonly entries = computed(() => this.data()?.entries ?? [], {
        debugName: "widgetCatalog.entries",
    });
    readonly failures = computed(() => this.data()?.failures ?? [], {
        debugName: "widgetCatalog.failures",
    });
    readonly definitions = computed(
        () => this.entries().map((entry) => entry.metadata),
        { debugName: "widgetCatalog.definitions" },
    );
    readonly catalogueRevision = computed(
        () => this.data()?.catalogueRevision,
        { debugName: "widgetCatalog.catalogueRevision" },
    );
    readonly catalogueEnvironment = computed(() => this.data()?.environment, {
        debugName: "widgetCatalog.environment",
    });
    readonly loading = this.catalog.isLoading;
    readonly error = this.catalog.error;
    readonly hasError = computed(() => Boolean(this.error()), {
        debugName: "widgetCatalog.hasError",
    });

    entryFor(type: string): WidgetCatalogEntry | undefined {
        return this.entries().find((entry) => entry.metadata.type === type);
    }

    reload(): void {
        invalidateRemoteManifest();
        this.catalog.reload();
    }

    private async loadCatalog(): Promise<WidgetCatalogData> {
        const config = getRuntimeConfig();
        if (config.catalogueUrl) {
            return this.loadDeployedCatalogue(config.catalogueUrl);
        }
        return this.loadManifestCatalogue();
    }

    private async loadManifestCatalogue(): Promise<WidgetCatalogData> {
        const manifest = await loadRemoteManifest();
        const containers = Object.keys(manifest).sort((first, second) =>
            first.localeCompare(second),
        );
        const rejected = registerCatalogueRemotes(
            Object.entries(manifest).map(([container, remoteEntry]) => ({
                container,
                remoteEntry,
            })),
        );
        const [grouping, results] = await Promise.all([
            loadManifestWidgetGrouping(),
            Promise.all(
                containers.map((container) => this.loadContainer(container)),
            ),
        ]);
        const entries: WidgetCatalogEntry[] = [];
        const failures: WidgetCatalogFailure[] = rejected.map((message) => ({
            container: "catalogue",
            message,
        }));
        const seenTypes = new Map<string, string>();

        for (const result of results) {
            if (result.failure || !result.metadata) {
                failures.push({
                    container: result.container,
                    message:
                        result.failure ??
                        `Remote "${result.container}" did not provide metadata.`,
                });
                continue;
            }
            const metadata = result.metadata;
            const existingContainer = seenTypes.get(metadata.type);
            if (existingContainer) {
                failures.push({
                    container: result.container,
                    message: `Duplicate widget type "${metadata.type}" already provided by "${existingContainer}".`,
                });
                continue;
            }
            seenTypes.set(metadata.type, result.container);
            const group = grouping.get(metadata.type);
            entries.push({
                container: result.container,
                metadata,
                ...(group
                    ? {
                          domainId: group.domainId,
                          widgetGroupId: group.widgetGroupId,
                          widgetGroupName: group.widgetGroupName,
                      }
                    : {}),
            });
        }

        return {
            entries: this.sortEntries(entries),
            failures,
        };
    }

    private async loadDeployedCatalogue(
        catalogueUrl: string,
    ): Promise<WidgetCatalogData> {
        const response = await firstValueFrom(
            this.http.get<unknown>(catalogueUrl),
        );
        const snapshot = parseDeployedCatalogueSnapshot(response);
        const entries: WidgetCatalogEntry[] = [];
        const failures: WidgetCatalogFailure[] = [];
        const seenTypes = new Map<string, string>();
        const seenContainers = new Map<string, string>();
        const remotes: { container: string; remoteEntry: string }[] = [];

        for (const catalogueEntry of snapshot.entries) {
            if (seenTypes.has(catalogueEntry.widgetType)) {
                failures.push({
                    container: catalogueEntry.container,
                    message: `Duplicate widget type "${catalogueEntry.widgetType}" already provided by "${seenTypes.get(catalogueEntry.widgetType)}".`,
                });
                continue;
            }
            if (seenContainers.has(catalogueEntry.container)) {
                failures.push({
                    container: catalogueEntry.container,
                    message: `Duplicate container "${catalogueEntry.container}" is also used by "${seenContainers.get(catalogueEntry.container)}".`,
                });
                continue;
            }
            if (
                !catalogueEntry.disabled &&
                !isAllowedRemoteUrl(catalogueEntry.remoteEntry)
            ) {
                failures.push({
                    container: catalogueEntry.container,
                    message: `Remote "${catalogueEntry.container}" uses an unapproved origin: ${catalogueEntry.remoteEntry}.`,
                });
                continue;
            }
            seenTypes.set(catalogueEntry.widgetType, catalogueEntry.container);
            seenContainers.set(
                catalogueEntry.container,
                catalogueEntry.widgetType,
            );
            entries.push({
                container: catalogueEntry.container,
                metadata: catalogueEntry.metadata,
                disabled: catalogueEntry.disabled,
                ...(catalogueEntry.disabledReason
                    ? { disabledReason: catalogueEntry.disabledReason }
                    : {}),
                projectId: catalogueEntry.projectId,
                releaseId: catalogueEntry.releaseId,
                version: catalogueEntry.version,
                ...(catalogueEntry.domainId
                    ? { domainId: catalogueEntry.domainId }
                    : {}),
                ...(catalogueEntry.widgetGroupId
                    ? { widgetGroupId: catalogueEntry.widgetGroupId }
                    : {}),
                ...(catalogueEntry.widgetGroupName
                    ? { widgetGroupName: catalogueEntry.widgetGroupName }
                    : {}),
            });
            if (!catalogueEntry.disabled) {
                remotes.push({
                    container: catalogueEntry.container,
                    remoteEntry: catalogueEntry.remoteEntry,
                });
            }
        }

        const rejected = registerCatalogueRemotes(remotes);
        for (const message of rejected) {
            failures.push({ container: "catalogue", message });
        }

        return {
            entries: this.sortEntries(entries),
            failures,
            catalogueRevision: snapshot.catalogueRevision,
            environment: snapshot.environment,
        };
    }

    private sortEntries(
        entries: readonly WidgetCatalogEntry[],
    ): WidgetCatalogEntry[] {
        return [...entries].sort(
            (first, second) =>
                first.metadata.category.localeCompare(
                    second.metadata.category,
                ) || first.metadata.name.localeCompare(second.metadata.name),
        );
    }

    private async loadContainer(
        container: string,
    ): Promise<RemoteMetadataResult> {
        try {
            const loaded = await loadRemote<RemoteMetadataModule>(
                `${container}/${WIDGET_METADATA_EXPOSE}`,
            );
            if (!isWidgetMetadata(loaded?.default)) {
                return {
                    container,
                    failure: `Remote "${container}" did not expose a valid "${WIDGET_METADATA_EXPOSE}" default export.`,
                };
            }
            return { container, metadata: loaded.default };
        } catch (error: unknown) {
            return {
                container,
                failure:
                    error instanceof Error
                        ? error.message
                        : `Could not load metadata from "${container}".`,
            };
        }
    }
}
