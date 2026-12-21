import { Component, computed, inject, input, signal } from "@angular/core";
import {
    DsBadge,
    DsBadgeVariant,
    DsButton,
    DsCardIconTone,
    DsEmptyState,
    DsIconButton,
} from "@design-system/ui";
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
import { SharedStateService } from "@shared-state/shared-state";
import type { WidgetActionHandler } from "@shared-state/shared-state";
import {
    WidgetFrame,
    WidgetFrameFooter,
    WidgetFrameHeader,
} from "@widget-frame/widget-frame";
import { CoreCompanyFilter } from "./components/company-filter/company-filter";
import { CoreCountryFilter } from "./components/country-filter/country-filter";
import { CoreDateFilter } from "./components/date-filter/date-filter";
import { CoreIndustryFilter } from "./components/industry-filter/industry-filter";
import { CoreRatingFilter } from "./components/rating-filter/rating-filter";
import { CORE_FILTER_COPY } from "./constants/core-filter.constants";
import { isCoreFilterKey } from "./constants/core-filter-keys.constants";
import type { CoreFilterWidgetState } from "./models/core-filter-widget.model";
import { CoreFilterStore } from "./state/core-filter.store";

@Component({
    selector: "app-core-filter",
    imports: [
        WidgetFrame,
        WidgetFrameFooter,
        WidgetFrameHeader,
        DsAccordion,
        DsBadge,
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
    ],
    providers: [CoreFilterStore],
    templateUrl: "./core-filter.html",
    styleUrl: "./core-filter.scss",
})
export class CoreFilter {
    readonly title = input.required<string>();
    readonly subtitle = input<string | undefined>(undefined);
    readonly icon = input<string | undefined>(undefined);
    readonly iconTone = input<DsCardIconTone>("primary");
    readonly badge = input<string | undefined>(undefined);
    readonly badgeVariant = input<DsBadgeVariant>("neutral");
    readonly tags = input<readonly string[]>([]);
    readonly cols = input<number | undefined>(undefined);
    readonly rows = input<number | undefined>(undefined);
    readonly manageable = input<boolean>(false);
    readonly widgetId = input.required<string>();
    readonly workspaceId = input.required<string>();
    readonly appId = input.required<string>();
    readonly onAction = input<WidgetActionHandler | undefined>(undefined);

    private readonly sharedState = inject(SharedStateService);
    private readonly interop = injectInterop({
        appId: this.appId,
        workspaceId: this.workspaceId,
        widgetId: this.widgetId,
    });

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

    constructor() {
        this.store.bindHostState(
            this.sharedState.selectWidgetState<CoreFilterWidgetState>(
                this.widgetId,
                this.workspaceId,
            ),
        );
    }

    protected requestEdit(): void {
        this.onAction()?.({ type: "edit" });
    }

    protected requestRemove(): void {
        this.onAction()?.({ type: "remove" });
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
        this.onAction()?.({ type: "notify", message: text });
    }
}
