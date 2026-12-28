import { Component, computed, inject, input } from "@angular/core";
import { rxResource } from "@angular/core/rxjs-interop";
import { DsSnackbarService } from "@design-system/overlays";
import { DsDatePipe } from "@design-system/pipes";
import {
    DsBadge,
    DsBanner,
    DsBannerAction,
    DsButton,
    DsDefinitionItem,
    DsDefinitionList,
    DsSpinner,
} from "@design-system/ui";
import { from, of } from "rxjs";
import { OAuthApi } from "../../../core/backend/oauth-api";
import { getRuntimeConfig } from "../../../core/config/runtime-config";
import { WidgetCatalog } from "../../../core/federation/widget-catalog";
import { AccessService } from "../../../core/state/access.service";
import { resolveShowcaseRuntimeKind } from "../../models/release-details.model";
import type {
    LoadedWidgetCatalog,
    RunningAppDetails,
} from "../../models/release-details.model";

function resolveAppUrl(): string {
    try {
        const base = new URL(document.baseURI);
        return `${base.origin}${base.pathname}`;
    } catch {
        return window.location.origin;
    }
}

@Component({
    selector: "app-release-details-panel",
    imports: [
        DsBadge,
        DsBanner,
        DsBannerAction,
        DsButton,
        DsDatePipe,
        DsDefinitionItem,
        DsDefinitionList,
        DsSpinner,
    ],
    templateUrl: "./release-details-panel.html",
    styleUrl: "./release-details-panel.scss",
})
export class ReleaseDetailsPanel {
    private readonly catalog = inject(WidgetCatalog);
    private readonly oauth = inject(OAuthApi);
    private readonly access = inject(AccessService);
    private readonly snackbar = inject(DsSnackbarService);

    readonly runtimeLabel = input.required<string>();
    readonly active = input<boolean>(false);

    protected readonly isAdmin = this.access.isWorkspaceAdmin;

    private readonly adminTokensResource = rxResource({
        params: () => ({
            active: this.active(),
            isAdmin: this.isAdmin(),
        }),
        stream: ({ params }) =>
            params.active && params.isAdmin
                ? from(this.oauth.readAdminTokens())
                : of(null),
        debugName: "releaseDetailsPanel.adminTokens",
    });

    protected readonly appDetails = computed<RunningAppDetails>(
        () => {
            const config = getRuntimeConfig();
            const release = config.release;
            return {
                runtimeKind: resolveShowcaseRuntimeKind(
                    release.environment,
                    window.location.hostname,
                ),
                url: resolveAppUrl(),
                version: release.version,
                commit: release.commit,
                servedAt: release.servedAt,
                builtAt: release.builtAt,
                deployedAt: release.deployedAt,
                deploymentTag: release.deploymentTag,
                deploymentUrl: release.deploymentUrl,
                discoveryMode: config.catalogueUrl ? "catalogue" : "manifest",
                sourceUrl: config.catalogueUrl || config.remoteManifestUrl,
                apiBaseUrl: config.apiBaseUrl,
                apiAuthMode: config.apiAuthMode,
                catalogueEnvironment:
                    this.catalog.catalogueEnvironment() ?? null,
                catalogueRevision: this.catalog.catalogueRevision() ?? null,
            };
        },
        { debugName: "releaseDetailsPanel.appDetails" },
    );

    protected readonly runtimeKind = computed(
        () => this.appDetails().runtimeKind,
        { debugName: "releaseDetailsPanel.runtimeKind" },
    );

    protected readonly isLocal = computed(
        () => this.runtimeKind() === "local",
        {
            debugName: "releaseDetailsPanel.isLocal",
        },
    );

    protected readonly configDiscoveryLabel = computed(
        () =>
            this.appDetails().discoveryMode === "catalogue"
                ? "Deployed catalogue"
                : "Local manifest",
        { debugName: "releaseDetailsPanel.configDiscoveryLabel" },
    );

    protected readonly configCatalogueLabel = computed(
        () => {
            const details = this.appDetails();
            if (
                details.catalogueEnvironment === null &&
                details.catalogueRevision === null
            ) {
                return "Not available";
            }
            return `${details.catalogueEnvironment ?? "Unknown"} (revision ${details.catalogueRevision ?? "n/a"})`;
        },
        { debugName: "releaseDetailsPanel.configCatalogueLabel" },
    );

    protected readonly configApiLabel = computed(
        () => {
            const details = this.appDetails();
            return `${details.apiBaseUrl || "Same origin"} (${details.apiAuthMode})`;
        },
        { debugName: "releaseDetailsPanel.configApiLabel" },
    );

    protected readonly widgetDetails = computed<LoadedWidgetCatalog>(
        () => {
            const widgets = this.catalog.entries().map((entry) => ({
                widgetType: entry.metadata.type,
                name: entry.metadata.name,
                container: entry.container,
                projectId: entry.projectId ?? null,
                releaseId: entry.releaseId ?? null,
                version: entry.version ?? null,
                widgetGroupName: entry.widgetGroupName ?? null,
                disabled: entry.disabled === true,
                disabledReason: entry.disabledReason ?? null,
            }));
            return {
                widgets,
                failures: this.catalog.failures().map((failure) => ({
                    container: failure.container,
                    message: failure.message,
                })),
            };
        },
        { debugName: "releaseDetailsPanel.widgetDetails" },
    );

    protected readonly catalogLoading = this.catalog.loading;
    protected readonly catalogError = computed(
        () => {
            const error = this.catalog.error();
            if (!error) {
                return null;
            }
            return error instanceof Error
                ? error.message
                : "The widget catalog could not be loaded.";
        },
        { debugName: "releaseDetailsPanel.catalogError" },
    );

    protected readonly adminTokensLoading = this.adminTokensResource.isLoading;
    protected readonly adminTokens = computed(
        () => {
            if (this.adminTokensResource.error()) {
                return null;
            }
            return this.adminTokensResource.value() ?? null;
        },
        { debugName: "releaseDetailsPanel.adminTokensValue" },
    );

    protected reloadCatalog(): void {
        this.catalog.reload();
    }

    protected async copyOAuthTokens(): Promise<void> {
        const tokens = this.adminTokens();
        if (!tokens) {
            return;
        }
        try {
            await navigator.clipboard.writeText(
                JSON.stringify(tokens, null, 2),
            );
            this.snackbar.show("OAuth tokens copied");
        } catch {
            this.snackbar.show("Could not copy OAuth tokens");
        }
    }

    protected commitLabel(commit: string | null): string {
        return commit && commit.trim().length > 0 ? commit : "Not recorded";
    }

    protected valueOrFallback(
        value: string | null | undefined,
        fallback = "Not recorded",
    ): string {
        return value && value.trim().length > 0 ? value : fallback;
    }
}
