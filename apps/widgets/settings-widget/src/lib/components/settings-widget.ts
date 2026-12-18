import { Component, computed, input, linkedSignal } from "@angular/core";
import type { WidgetActionHandler } from "@showcase/state";
import {
    DsBadge,
    DsBadgeVariant,
    DsButton,
    DsCard,
    DsCardFooter,
    DsCardHeaderAction,
    DsCardIconTone,
} from "@design-system/ui";
import { DsToggle } from "@design-system/forms";
import { DsDivider } from "@design-system/layout";
import { TOGGLES_BY_PRESET } from "../constants/toggles.constants";

@Component({
    selector: "app-settings-widget",
    imports: [
        DsCard,
        DsCardFooter,
        DsCardHeaderAction,
        DsBadge,
        DsButton,
        DsDivider,
        DsToggle,
    ],
    templateUrl: "./settings-widget.html",
    styleUrl: "./settings-widget.scss",
})
export class SettingsWidget {
    readonly title = input.required<string>();
    readonly subtitle = input<string | undefined>(undefined);
    readonly icon = input<string | undefined>(undefined);
    readonly iconTone = input<DsCardIconTone>("primary");
    readonly badge = input<string | undefined>(undefined);
    readonly badgeVariant = input<DsBadgeVariant>("neutral");
    readonly preset = input<string | undefined>(undefined);
    readonly widgetId = input.required<string>();
    readonly workspaceId = input.required<string>();
    readonly onAction = input<WidgetActionHandler | undefined>(undefined);

    protected readonly overrides = linkedSignal<
        string | undefined,
        Record<string, boolean>
    >({
        source: this.preset,
        computation: () => ({}),
    });
    protected readonly baseToggles = computed(
        () =>
            TOGGLES_BY_PRESET[this.preset() ?? "analytics"] ??
            TOGGLES_BY_PRESET["analytics"],
    );
    protected readonly toggles = computed(() => {
        const overrides = this.overrides();
        return this.baseToggles().map((toggle) => ({
            ...toggle,
            checked: overrides[toggle.id] ?? toggle.defaultChecked,
        }));
    });
    protected readonly enabledCount = computed(
        () => this.toggles().filter((toggle) => toggle.checked).length,
    );

    protected onChanged(id: string, checked: boolean): void {
        this.overrides.update((current) => ({ ...current, [id]: checked }));
    }

    protected reset(): void {
        this.overrides.set({});
    }
}
