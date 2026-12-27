import { Component, input, output } from "@angular/core";
import { DsButton } from "@design-system/ui";
import { DsInput, DsSelect } from "@design-system/forms";
import type { DsSelectOption, DsSelectValue } from "@design-system/forms";
import { DsInline } from "@design-system/layout";
import {
    LIFECYCLE_ATTENTION_OPTIONS,
    LIFECYCLE_STATUS_OPTIONS,
    isLifecycleAttention,
    isLifecycleStatus,
    type WidgetLifecycleAttention,
} from "../../models/widget-lifecycle-filters";
import type { WidgetLifecycleStatus } from "../../models/widget-lifecycle.model";

@Component({
    selector: "app-widget-lifecycle-toolbar",
    imports: [DsButton, DsInline, DsInput, DsSelect],
    templateUrl: "./widget-lifecycle-toolbar.html",
    styleUrl: "./widget-lifecycle-toolbar.scss",
})
export class WidgetLifecycleToolbar {
    readonly query = input.required<string>();
    readonly domainId = input.required<string>();
    readonly groupId = input.required<string>();
    readonly status = input.required<WidgetLifecycleStatus | "all">();
    readonly attention = input.required<WidgetLifecycleAttention>();
    readonly domainOptions = input.required<readonly DsSelectOption[]>();
    readonly groupOptions = input.required<readonly DsSelectOption[]>();
    readonly hasFilters = input(false);

    readonly queryChange = output<string>();
    readonly domainChange = output<string>();
    readonly groupChange = output<string>();
    readonly statusChange = output<WidgetLifecycleStatus | "all">();
    readonly attentionChange = output<WidgetLifecycleAttention>();
    readonly clearFilters = output<void>();

    protected readonly statusOptions = LIFECYCLE_STATUS_OPTIONS;
    protected readonly attentionOptions = LIFECYCLE_ATTENTION_OPTIONS;

    protected onDomainChange(value: DsSelectValue): void {
        this.domainChange.emit(
            typeof value === "string" && value.length > 0 ? value : "all",
        );
    }

    protected onGroupChange(value: DsSelectValue): void {
        this.groupChange.emit(
            typeof value === "string" && value.length > 0 ? value : "all",
        );
    }

    protected onStatusChange(value: DsSelectValue): void {
        this.statusChange.emit(
            typeof value === "string" && isLifecycleStatus(value)
                ? value
                : "all",
        );
    }

    protected onAttentionChange(value: DsSelectValue): void {
        this.attentionChange.emit(
            typeof value === "string" && isLifecycleAttention(value)
                ? value
                : "all",
        );
    }
}
