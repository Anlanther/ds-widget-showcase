import { Component, computed, inject, input, signal } from "@angular/core";
import { DsButtonToggleGroup, DsSelect } from "@design-system/forms";
import type {
    DsButtonToggleOption,
    DsButtonToggleValue,
    DsSelectValue,
} from "@design-system/forms";
import { DsInline } from "@design-system/layout";
import { DsButton } from "@design-system/ui";
import type { WidgetFeatureAccess } from "@shared-state/shared-state";
import { WkSavedViews } from "@widget-kit/saved-views";
import { CORE_FILTER_COPY } from "../../constants/core-filter.constants";
import { isCoreFilterKey } from "../../constants/core-filter-keys.constants";
import { CORE_FILTER_LAYOUT_COPY } from "../../constants/core-filter-layout.constants";
import {
    CORE_FILTER_SNAPSHOT_COPY,
    CORE_FILTER_SNAPSHOT_NAME_MAX_LENGTH,
} from "../../constants/core-filter-snapshots.constants";
import { CoreFilterStore } from "../../state/core-filter.store";

@Component({
    selector: "app-core-filter-header",
    imports: [DsButton, DsButtonToggleGroup, DsInline, DsSelect, WkSavedViews],
    templateUrl: "./filter-header.html",
    styleUrl: "./filter-header.scss",
    host: {
        "data-test": "cfilter-header",
    },
})
export class CoreFilterHeader {
    readonly snapshotFeature = input.required<WidgetFeatureAccess>();
    readonly canShowSnapshots = input.required<boolean>();

    protected readonly store = inject(CoreFilterStore);
    protected readonly copy = CORE_FILTER_COPY;
    protected readonly layoutCopy = CORE_FILTER_LAYOUT_COPY;
    protected readonly snapshotCopy = CORE_FILTER_SNAPSHOT_COPY;
    protected readonly snapshotNameMaxLength =
        CORE_FILTER_SNAPSHOT_NAME_MAX_LENGTH;
    protected readonly snapshotTestIdPrefix = "cfilter-snapshot";
    protected readonly snapshotDefaultNamePrefix = "Snapshot";
    protected readonly layoutOptions: readonly DsButtonToggleOption[] = [
        {
            value: "vertical",
            label: "",
            icon: "rows",
            ariaLabel: CORE_FILTER_LAYOUT_COPY.verticalLabel,
            testId: "cfilter-layout-vertical",
        },
        {
            value: "horizontal",
            label: "",
            icon: "columns",
            ariaLabel: CORE_FILTER_LAYOUT_COPY.horizontalLabel,
            testId: "cfilter-layout-horizontal",
        },
    ];
    protected readonly selectedFilterKey = signal<DsSelectValue>(null, {
        debugName: "coreFilterHeader.selectedFilterKey",
    });
    protected readonly addFilterPlaceholder = computed(
        () =>
            this.store.inactiveFilterOptions().length === 0
                ? this.copy.allFiltersAddedPlaceholder
                : this.copy.addFilterPlaceholder,
        { debugName: "coreFilterHeader.addFilterPlaceholder" },
    );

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

    protected onLayoutChange(value: DsButtonToggleValue): void {
        if (value === "vertical" || value === "horizontal") {
            this.store.setLayoutMode(value);
        }
    }
}
