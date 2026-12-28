import {
    Component,
    computed,
    inject,
    input,
    output,
    signal,
} from "@angular/core";
import { rxResource } from "@angular/core/rxjs-interop";
import { DsSelect } from "@design-system/forms";
import type { DsSelectValue } from "@design-system/forms";
import { DsSnackbarService } from "@design-system/overlays";
import { DsDatePipe } from "@design-system/pipes";
import {
    DsBadge,
    DsBanner,
    DsBannerAction,
    DsButton,
    DsDefinitionItem,
    DsDefinitionList,
    DsIconButton,
    DsSpinner,
} from "@design-system/ui";
import { from, of } from "rxjs";
import { OAuthApi } from "../../../core/backend/oauth-api";
import { getRuntimeConfig } from "../../../core/config/runtime-config";
import { WidgetCatalog } from "../../../core/federation/widget-catalog";
import { AccessService } from "../../../core/state/access.service";
import {
    DEFAULT_SHOWCASE_RELEASE_ENVIRONMENT,
    RELEASE_ENVIRONMENT_OPTIONS,
    isShowcaseReleaseEnvironment,
    releaseEnvironmentLabel,
} from "../../models/release-details.model";
import type {
    EnvironmentReleaseDetails,
    LocalReleaseDetails,
    ReleaseWidgetDetails,
    ShowcaseBuildSummary,
    ShowcaseReleaseEnvironment,
} from "../../models/release-details.model";
import { ReleaseDetailsPersistence } from "../../services/release-details.persistence";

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
        DsIconButton,
        DsSelect,
        DsSpinner,
    ],
    templateUrl: "./release-details-panel.html",
    styleUrl: "./release-details-panel.scss",
    host: {
        "[attr.id]": "id()",
        role: "dialog",
        "aria-label": "Release details",
    },
})
export class ReleaseDetailsPanel {
    private readonly catalog = inject(WidgetCatalog);
    private readonly persistence = inject(ReleaseDetailsPersistence);
    private readonly oauth = inject(OAuthApi);
    private readonly access = inject(AccessService);
    private readonly snackbar = inject(DsSnackbarService);

    readonly id = input<string>("showcase-release-details-panel");
    readonly dismiss = output<void>();

    protected readonly environmentOptions = RELEASE_ENVIRONMENT_OPTIONS;
    protected readonly environment = signal<ShowcaseReleaseEnvironment>(
        DEFAULT_SHOWCASE_RELEASE_ENVIRONMENT,
        { debugName: "releaseDetailsPanel.environment" },
    );
    protected readonly isAdmin = this.access.isWorkspaceAdmin;
    protected readonly selectedEnvironmentLabel = computed(
        () => releaseEnvironmentLabel(this.environment()),
        { debugName: "releaseDetailsPanel.selectedEnvironmentLabel" },
    );

    private readonly environmentResource = rxResource({
        params: () => ({ environment: this.environment() }),
        stream: ({ params }) =>
            params.environment === "local"
                ? of(null)
                : this.persistence.loadEnvironment(params.environment),
        debugName: "releaseDetailsPanel.environmentDetails",
    });

    private readonly adminTokensResource = rxResource({
        params: () => this.isAdmin(),
        stream: ({ params }) =>
            params ? from(this.oauth.readAdminTokens()) : of(null),
        debugName: "releaseDetailsPanel.adminTokens",
    });

    protected readonly buildSummary = computed<ShowcaseBuildSummary>(
        () => {
            const config = getRuntimeConfig();
            const release = config.release;
            return {
                environment: release.environment,
                version: release.version,
                commit: release.commit,
                builtAt: release.builtAt,
                releaseTag: release.releaseTag,
                discoveryMode: config.catalogueUrl ? "catalogue" : "manifest",
                sourceUrl: config.catalogueUrl || config.remoteManifestUrl,
                apiBaseUrl: config.apiBaseUrl,
                apiAuthMode: config.apiAuthMode,
                catalogueEnvironment:
                    this.catalog.catalogueEnvironment() ?? null,
                catalogueRevision: this.catalog.catalogueRevision() ?? null,
            };
        },
        { debugName: "releaseDetailsPanel.buildSummary" },
    );

    protected readonly buildEnvironmentLabel = computed(
        () => releaseEnvironmentLabel(this.buildSummary().environment),
        { debugName: "releaseDetailsPanel.buildEnvironmentLabel" },
    );

    protected readonly buildDiscoveryLabel = computed(
        () =>
            this.buildSummary().discoveryMode === "catalogue"
                ? "Deployed catalogue"
                : "Local manifest",
        { debugName: "releaseDetailsPanel.buildDiscoveryLabel" },
    );

    protected readonly buildCatalogueLabel = computed(
        () => {
            const summary = this.buildSummary();
            if (
                summary.catalogueEnvironment === null &&
                summary.catalogueRevision === null
            ) {
                return "Not available";
            }
            return `${summary.catalogueEnvironment ?? "Unknown"} (revision ${summary.catalogueRevision ?? "n/a"})`;
        },
        { debugName: "releaseDetailsPanel.buildCatalogueLabel" },
    );

    protected readonly buildApiLabel = computed(
        () => {
            const summary = this.buildSummary();
            return `${summary.apiBaseUrl || "Same origin"} (${summary.apiAuthMode})`;
        },
        { debugName: "releaseDetailsPanel.buildApiLabel" },
    );

    protected readonly localDetails = computed<LocalReleaseDetails>(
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
        { debugName: "releaseDetailsPanel.localDetails" },
    );

    protected readonly localCatalogLoading = this.catalog.loading;
    protected readonly localCatalogError = computed(
        () => {
            const error = this.catalog.error();
            if (!error) {
                return null;
            }
            return error instanceof Error
                ? error.message
                : "The local widget catalog could not be loaded.";
        },
        { debugName: "releaseDetailsPanel.localCatalogError" },
    );

    protected readonly environmentLoading = this.environmentResource.isLoading;
    protected readonly environmentDetails =
        computed<EnvironmentReleaseDetails | null>(
            () => {
                if (this.environmentResource.error()) {
                    return null;
                }
                return this.environmentResource.value() ?? null;
            },
            { debugName: "releaseDetailsPanel.environmentDetailsValue" },
        );
    protected readonly environmentError = computed(
        () => {
            const error = this.environmentResource.error();
            if (!error) {
                return null;
            }
            return error instanceof Error
                ? error.message
                : "Release details could not be loaded.";
        },
        { debugName: "releaseDetailsPanel.environmentError" },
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

    protected onEnvironmentChange(value: DsSelectValue): void {
        if (isShowcaseReleaseEnvironment(value)) {
            this.environment.set(value);
        }
    }

    protected reloadEnvironment(): void {
        this.environmentResource.reload();
    }

    protected reloadLocalCatalog(): void {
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

    protected close(): void {
        this.dismiss.emit();
    }

    protected commitLabel(commit: string | null): string {
        return commit && commit.trim().length > 0 ? commit : "Not recorded";
    }

    protected shortCommitLabel(commit: string | null): string {
        if (!commit || commit.trim().length === 0) {
            return "Not recorded";
        }
        return commit.length > 12 ? commit.slice(0, 12) : commit;
    }

    protected versionsLabel(widgets: readonly ReleaseWidgetDetails[]): string {
        const versions = Array.from(
            new Set(widgets.map((widget) => widget.version)),
        ).sort();
        return versions.length > 0
            ? versions.map((version) => `v${version}`).join(", ")
            : "No widgets";
    }

    protected valueOrFallback(
        value: string | null | undefined,
        fallback = "Not recorded",
    ): string {
        return value && value.trim().length > 0 ? value : fallback;
    }
}
