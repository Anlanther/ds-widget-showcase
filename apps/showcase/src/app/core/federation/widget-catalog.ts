import { Service, computed, resource } from "@angular/core";
import { loadRemote } from "@module-federation/enhanced/runtime";
import { isWidgetMetadata } from "@shared-state/shared-state";
import type { WidgetMetadata } from "@shared-state/shared-state";
import { loadRemoteManifest } from "./remote-manifest";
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
    readonly loading = this.catalog.isLoading;
    readonly error = this.catalog.error;
    readonly hasError = computed(() => Boolean(this.error()), {
        debugName: "widgetCatalog.hasError",
    });

    entryFor(type: string): WidgetCatalogEntry | undefined {
        return this.entries().find((entry) => entry.metadata.type === type);
    }

    reload(): void {
        this.catalog.reload();
    }

    private async loadCatalog(): Promise<WidgetCatalogData> {
        const manifest = await loadRemoteManifest();
        const containers = Object.keys(manifest).sort((first, second) =>
            first.localeCompare(second),
        );
        const results = await Promise.all(
            containers.map((container) => this.loadContainer(container)),
        );
        const entries: WidgetCatalogEntry[] = [];
        const failures: WidgetCatalogFailure[] = [];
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
            entries.push({ container: result.container, metadata });
        }

        entries.sort(
            (first, second) =>
                first.metadata.category.localeCompare(
                    second.metadata.category,
                ) || first.metadata.name.localeCompare(second.metadata.name),
        );

        return { entries, failures };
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
