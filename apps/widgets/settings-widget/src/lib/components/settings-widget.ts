import {
    Component,
    computed,
    inject,
    input,
    linkedSignal,
} from "@angular/core";
import { ShowcaseStateService } from "../../../../../../libs/shared-state/src";
import type { WidgetActionHandler } from "../../../../../../libs/shared-state/src";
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
import { DEFAULT_SETTINGS_WIDGET_STATE } from "../constants/toggles.constants";
import type { SettingsWidgetState } from "../models/toggle-item.model";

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
    private readonly showcaseState = inject(ShowcaseStateService);

    readonly title = input.required<string>();
    readonly subtitle = input<string | undefined>(undefined);
    readonly icon = input<string | undefined>(undefined);
    readonly iconTone = input<DsCardIconTone>("primary");
    readonly badge = input<string | undefined>(undefined);
    readonly badgeVariant = input<DsBadgeVariant>("neutral");
    readonly widgetId = input.required<string>();
    readonly workspaceId = input.required<string>();
    readonly onAction = input<WidgetActionHandler | undefined>(undefined);

    private readonly hostState =
        this.showcaseState.selectWidgetState<SettingsWidgetState>(
            this.widgetId,
            this.workspaceId,
        );

    protected readonly overrides = linkedSignal<
        SettingsWidgetState | undefined,
        Record<string, boolean>
    >({
        source: this.hostState,
        computation: () => ({}),
    });
    protected readonly baseToggles = computed(
        () =>
            this.hostState()?.toggles ?? DEFAULT_SETTINGS_WIDGET_STATE.toggles,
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
