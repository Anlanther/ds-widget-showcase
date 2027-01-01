import { Component, computed, inject, input, signal } from "@angular/core";
import { DsButton, DsEmptyState, DsIconButton } from "@design-system/ui";
import { DEFAULT_WIDGET_FEATURE_ACCESS } from "@shared-state/shared-state";
import type { WidgetFeatureAccess } from "@shared-state/shared-state";
import { DsSelect } from "@design-system/forms";
import type { DsSelectValue } from "@design-system/forms";
import {
    DsAccordion,
    DsExpansionPanel,
    DsExpansionPanelAction,
} from "@design-system/disclosure";
import { DsInline, DsStack } from "@design-system/layout";
import {
    InteropMessageType,
    createInteropMessage,
    injectInterop,
} from "@interop/interop";
import {
    SharedStateService,
    widgetHostIdentity,
    widgetStateKey,
} from "@shared-state/shared-state";
import type { WidgetHostInputs } from "@shared-state/shared-state";
import { WidgetContent, WidgetContentFooter } from "@widget-frame/widget-frame";
import { CoreCompanyFilter } from "./components/company-filter/company-filter";
import { CoreCountryFilter } from "./components/country-filter/country-filter";
import { CoreDateFilter } from "./components/date-filter/date-filter";
import { CoreIndustryFilter } from "./components/industry-filter/industry-filter";
import { CoreRatingFilter } from "./components/rating-filter/rating-filter";
import { CoreFilterSnapshots } from "./components/snapshot-controls/snapshot-controls";
import {
    CORE_FILTER_COPY,
    CORE_FILTER_STATE_KEY,
} from "./constants/core-filter.constants";
import {
    CORE_FILTER_FEATURE_SAVE_STATES,
    CORE_FILTER_SNAPSHOTS_STATE_KEY,
} from "./constants/core-filter-snapshots.constants";
import { isCoreFilterKey } from "./constants/core-filter-keys.constants";
import type { CoreFilterWidgetState } from "./models/core-filter-widget.model";
import { CoreFilterStore } from "./state/core-filter.store";

@Component({
    selector: "app-core-filter",
    imports: [
        WidgetContent,
        WidgetContentFooter,
        DsAccordion,
        DsButton,
        DsEmptyState,
        DsExpansionPanel,
        DsExpansionPanelAction,
        DsIconButton,
        DsInline,
        DsSelect,
        DsStack,
        CoreCompanyFilter,
        CoreCountryFilter,
        CoreDateFilter,
        CoreIndustryFilter,
        CoreRatingFilter,
        CoreFilterSnapshots,
    ],
    providers: [CoreFilterStore],
    templateUrl: "./core-filter.html",
    styleUrl: "./core-filter.scss",
    host: {
        "data-test": "cfilter-root",
    },
})
export class CoreFilter {
    readonly host = input.required<WidgetHostInputs>();

    private readonly identity = widgetHostIdentity(this.host);
    private readonly sharedState = inject(SharedStateService);
    private readonly interop = injectInterop(this.identity);

    protected readonly store = inject(CoreFilterStore);
    protected readonly copy = CORE_FILTER_COPY;
    protected readonly selectedFilterKey = signal<DsSelectValue>(null, {
        debugName: "coreFilter.selectedFilterKey",
    });
    protected readonly addFilterPlaceholder = computed(
        () =>
            this.store.inactiveFilterOptions().length === 0
                ? this.copy.allFiltersAddedPlaceholder
                : this.copy.addFilterPlaceholder,
        { debugName: "coreFilter.addFilterPlaceholder" },
    );
    protected readonly snapshotFeature = computed<WidgetFeatureAccess>(() => {
        const feature =
            this.host().features?.[CORE_FILTER_FEATURE_SAVE_STATES] ??
            DEFAULT_WIDGET_FEATURE_ACCESS;
        if (this.host().readOnly) {
            return { ...feature, create: false, update: false, delete: false };
        }
        if (!feature.enabled || !feature.read) {
            return {
                enabled: feature.enabled,
                read: false,
                create: false,
                update: false,
                delete: false,
            };
        }
        return feature;
    });
    protected readonly canShowSnapshots = computed(
        () => !this.host().dialog && this.snapshotFeature().read,
        { debugName: "coreFilter.canShowSnapshots" },
    );

    constructor() {
        this.store.bindHostState(
            this.sharedState.selectWidgetState<CoreFilterWidgetState>(
                this.identity.widgetId,
                this.identity.workspaceId,
            ),
            () =>
                widgetStateKey({
                    appId: this.identity.appId(),
                    workspaceId: this.identity.workspaceId(),
                    widgetId: this.identity.widgetId(),
                    key: CORE_FILTER_STATE_KEY,
                }),
            () =>
                widgetStateKey({
                    appId: this.identity.appId(),
                    workspaceId: this.identity.workspaceId(),
                    widgetId: this.identity.widgetId(),
                    key: CORE_FILTER_SNAPSHOTS_STATE_KEY,
                }),
        );
    }

    protected onCreateSnapshot(name: string): void {
        this.store.createSnapshot(name);
    }

    protected onUpdateSnapshot(): void {
        this.store.updateActiveSnapshot();
    }

    protected onDeleteSnapshot(snapshotId: string): void {
        this.store.deleteSnapshot(snapshotId);
    }

    protected onSwitchSnapshot(snapshotId: string | null): void {
        this.store.switchSnapshot(snapshotId);
    }

    protected onAddFilter(value: DsSelectValue): void {
        if (typeof value === "string" && isCoreFilterKey(value)) {
            this.store.addFilter(value);
        }
        this.selectedFilterKey.set(null);
    }

    protected removeFilterLabel(displayName: string): string {
        return `Remove ${displayName} filter`;
    }

    protected broadcastFilters(): void {
        const text = this.store.broadcastText();
        if (!text) {
            return;
        }
        this.interop.publish(
            createInteropMessage(InteropMessageType.Info, { text }),
        );
        this.host().onAction({ type: "notify", message: text });
    }
}
